#define _UNICODE
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#include <commdlg.h>
#include <shlobj.h>
#include <shlwapi.h>
#include <WebView2.h>
#include <string>
#include <vector>
using std::wstring;
static HWND win;
static ICoreWebView2Controller *controller=nullptr;
static ICoreWebView2 *view=nullptr;
static wstring entry,folder;
static const wchar_t title[]=L"Key Bulin Sindon " APP_NAME;
static const UINT SAVE_FILE=WM_APP+1;
static wstring toSave;

static void fail(){
    MessageBoxW(win,L"Não foi possível iniciar o KBS. Verifique o Microsoft Edge WebView2 Runtime e a pasta de dados do usuário.\n\nCannot launch KBS. Check WebView2 Runtime and your local app data folder.",title,MB_ICONERROR);
    if(win) DestroyWindow(win);
}
static bool writeBytes(const wstring& path,const void *data,DWORD size){
    HANDLE h=CreateFileW(path.c_str(),GENERIC_WRITE,0,nullptr,CREATE_ALWAYS,FILE_ATTRIBUTE_NORMAL,nullptr);
    if(h==INVALID_HANDLE_VALUE)return false;
    DWORD n=0;
    bool ok=WriteFile(h,data,size,&n,nullptr)&&n==size;
    CloseHandle(h);return ok;
}
static bool extract(int id,const wstring& path){
    HRSRC src=FindResourceW(nullptr,MAKEINTRESOURCEW(id),RT_RCDATA);
    if(!src)return false;
    void* ptr=LockResource(LoadResource(nullptr,src));
    DWORD len=SizeofResource(nullptr,src);
    if(!ptr||!len)return false;
    HANDLE f=CreateFileW(path.c_str(),GENERIC_READ,FILE_SHARE_READ|FILE_SHARE_DELETE,nullptr,OPEN_EXISTING,0,nullptr);
    if(f!=INVALID_HANDLE_VALUE){
        std::vector<unsigned char> buf(len);
        DWORD n=0;
        bool same=GetFileSize(f,nullptr)==len&&ReadFile(f,buf.data(),len,&n,nullptr)&&n==len&&!memcmp(buf.data(),ptr,len);
        CloseHandle(f);if(same)return true;
    }
    return writeBytes(path,ptr,len);
}
static void saveFile(){
    wstring message;message.swap(toSave);
    auto pos=message.find(L'\n',5);
    if(pos==wstring::npos||pos>34||message.size()>8192)return;
    wstring name=message.substr(5,pos-5),body=message.substr(pos+1);
    if(name.find_first_of(L"/\\:")!=wstring::npos||!name.ends_with(L".key")||body.find(L"\"KBS-DEMO\"")==wstring::npos)return;
    wchar_t path[32768]={};lstrcpynW(path,name.c_str(),32768);
    OPENFILENAMEW dlg={};dlg.lStructSize=sizeof(dlg);dlg.hwndOwner=win;
    dlg.lpstrFilter=L"KBS (*.key)\0*.key\0";dlg.lpstrFile=path;dlg.nMaxFile=32768;
    dlg.lpstrDefExt=L"key";dlg.Flags=OFN_OVERWRITEPROMPT|OFN_PATHMUSTEXIST|OFN_NOCHANGEDIR;
    if(!GetSaveFileNameW(&dlg))return;
    std::vector<char> data(body.size()*4+1);
    int n=WideCharToMultiByte(CP_UTF8,0,body.data(),int(body.size()),data.data(),int(data.size()),nullptr,nullptr);
    bool ok=n>0&&!lstrcmpiW(PathFindExtensionW(path),L".key")&&writeBytes(path,data.data(),n);
    if(view)view->ExecuteScript(ok?L"kbsNotice('saved')":L"kbsNotice('write')",nullptr);
}
static void resize(){
    if(!controller)return;
    RECT r;GetClientRect(win,&r);controller->put_Bounds(r);
}
template<class T> struct Handler: T {
    IID iid;
    Handler(const wchar_t* s){IIDFromString(s,&iid);}
    // Each callback lives for the lifetime of the process.
    ULONG STDMETHODCALLTYPE AddRef() override{return 2;}
    ULONG STDMETHODCALLTYPE Release() override{return 1;}
    HRESULT STDMETHODCALLTYPE QueryInterface(REFIID id,void** p)override{
        if(!p)return E_POINTER;
        *p=nullptr;
        if(id!=IID_IUnknown&&id!=iid)return E_NOINTERFACE;
        *p=static_cast<T*>(this);AddRef();return S_OK;
    }
};
struct Message:Handler<ICoreWebView2WebMessageReceivedEventHandler>{
    Message():Handler(L"{57213f19-00e6-49fa-8e07-898ea01ecbd2}"){}
    HRESULT STDMETHODCALLTYPE Invoke(ICoreWebView2*,ICoreWebView2WebMessageReceivedEventArgs* e)override{
        LPWSTR text=nullptr;
        if(SUCCEEDED(e->TryGetWebMessageAsString(&text))&&text){
            if(!wcsncmp(text,L"save\n",5)&&toSave.empty()){
                toSave=text;PostMessageW(win,SAVE_FILE,0,0);
            }
            CoTaskMemFree(text);
        }
        return S_OK;
    }
} messageHandler;
struct Navigation:Handler<ICoreWebView2NavigationStartingEventHandler>{
    Navigation():Handler(L"{9adbe429-f36d-432b-9ddc-f8881fbd76e3}"){}
    HRESULT STDMETHODCALLTYPE Invoke(ICoreWebView2*,ICoreWebView2NavigationStartingEventArgs* e)override{
        LPWSTR uri=nullptr;e->get_Uri(&uri);
        wchar_t path[32768];DWORD len=32768;
        if(!uri||FAILED(PathCreateFromUrlW(uri,path,&len,0))||lstrcmpiW(path,entry.c_str()))e->put_Cancel(TRUE);
        CoTaskMemFree(uri);return S_OK;
    }
} navigation;
struct ControllerReady:Handler<ICoreWebView2CreateCoreWebView2ControllerCompletedHandler>{
    ControllerReady():Handler(L"{6c4819f3-c9b7-4260-8127-c9f5bde7f68c}"){}
    HRESULT STDMETHODCALLTYPE Invoke(HRESULT hr,ICoreWebView2Controller* c)override{
        if(FAILED(hr)||!c||FAILED(c->get_CoreWebView2(&view))){fail();return S_OK;}
        controller=c;c->AddRef();resize();
        ICoreWebView2Settings* s=nullptr;
        if(SUCCEEDED(view->get_Settings(&s))){
            s->put_AreDefaultContextMenusEnabled(FALSE);s->put_AreDevToolsEnabled(FALSE);
            s->put_IsStatusBarEnabled(FALSE);s->Release();
        }
        EventRegistrationToken token={};
        view->add_NavigationStarting(&navigation,&token);
        view->add_WebMessageReceived(&messageHandler,&token);
        wchar_t url[32768];DWORD len=32768;
        if(FAILED(UrlCreateFromPathW(entry.c_str(),url,&len,0))||FAILED(view->Navigate(url)))fail();
        else controller->put_IsVisible(TRUE);
        return S_OK;
    }
} controllerReady;
struct EnvReady:Handler<ICoreWebView2CreateCoreWebView2EnvironmentCompletedHandler>{
    EnvReady():Handler(L"{4e8a3389-c9d8-4bd2-b6b5-124fee6cc14d}"){}
    HRESULT STDMETHODCALLTYPE Invoke(HRESULT hr,ICoreWebView2Environment* env)override{
        if(FAILED(hr)||!env||FAILED(env->CreateCoreWebView2Controller(win,&controllerReady)))fail();
        return S_OK;
    }
} envReady;
LRESULT CALLBACK windowProc(HWND h,UINT m,WPARAM w,LPARAM l){
    switch(m){
    case WM_SIZE:resize();return 0;
    case WM_GETMINMAXINFO:reinterpret_cast<MINMAXINFO*>(l)->ptMinTrackSize={360,440};return 0;
    case WM_SETFOCUS:if(controller)controller->MoveFocus(COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC);return 0;
    case WM_DPICHANGED:{
        RECT* r=reinterpret_cast<RECT*>(l);
        SetWindowPos(h,nullptr,r->left,r->top,r->right-r->left,r->bottom-r->top,SWP_NOZORDER|SWP_NOACTIVATE);return 0;
    }
    case SAVE_FILE:saveFile();return 0;
    case WM_DESTROY:
        if(controller){controller->Close();controller->Release();controller=nullptr;}
        if(view){view->Release();view=nullptr;}
        PostQuitMessage(0);return 0;
    }
    return DefWindowProcW(h,m,w,l);
}
int WINAPI wWinMain(HINSTANCE instance,HINSTANCE,PWSTR,int show){
    if(FAILED(CoInitializeEx(nullptr,COINIT_APARTMENTTHREADED)))return 1;
    wchar_t base[MAX_PATH];
    if(FAILED(SHGetFolderPathW(nullptr,CSIDL_LOCAL_APPDATA,nullptr,0,base))){fail();return 1;}
    folder=wstring(base)+L"\\KBS2-"+APP_NAME;CreateDirectoryW(folder.c_str(),nullptr);
    entry=folder+L"\\index.html";
    auto dll=folder+L"\\WebView2Loader.dll";
    if(!extract(201,entry)||!extract(202,dll)){fail();return 1;}
    auto loader=LoadLibraryExW(dll.c_str(),nullptr,LOAD_LIBRARY_SEARCH_SYSTEM32|LOAD_LIBRARY_SEARCH_DLL_LOAD_DIR);
    if(!loader){fail();return 1;}
    auto create=reinterpret_cast<decltype(&CreateCoreWebView2EnvironmentWithOptions)>(GetProcAddress(loader,"CreateCoreWebView2EnvironmentWithOptions"));
    if(!loader||!create){fail();return 1;}
    WNDCLASSW wc={};wc.lpfnWndProc=windowProc;wc.hInstance=instance;wc.lpszClassName=L"KBS";
    wc.hCursor=LoadCursorW(nullptr,IDC_ARROW);wc.hIcon=LoadIconW(instance,MAKEINTRESOURCEW(101));
    wc.hbrBackground=(HBRUSH)(COLOR_WINDOW+1);RegisterClassW(&wc);
    RECT work;SystemParametersInfoW(SPI_GETWORKAREA,0,&work,0);
    int width=std::min(1030L,work.right-work.left),height=std::min(740L,work.bottom-work.top);
    win=CreateWindowW(L"KBS",title,WS_OVERLAPPEDWINDOW,work.left+(work.right-work.left-width)/2,
        work.top+(work.bottom-work.top-height)/2,width,height,nullptr,nullptr,instance,nullptr);
    if(!win){fail();return 1;}
    ShowWindow(win,show);
    if(FAILED(create(nullptr,(folder+L"\\Profile").c_str(),nullptr,&envReady))){fail();return 1;}
    MSG msg;
    while(GetMessageW(&msg,nullptr,0,0)>0){TranslateMessage(&msg);DispatchMessageW(&msg);}
    CoUninitialize();return 0;
}
