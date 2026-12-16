#include <windows.h>
#include <mfapi.h>
#include <mfidl.h>
#include <mfreadwrite.h>
#include <wrl/client.h>
#include <cstdio>
using Microsoft::WRL::ComPtr;
#define OK(x) if (HRESULT hr=(x); FAILED(hr)){printf("error %lx on %d\n",hr,__LINE__);return 1;}
int wmain(int argc,wchar_t** argv){
 if(argc!=2)return 1;
 OK(CoInitializeEx(nullptr,COINIT_MULTITHREADED))
 OK(MFStartup(MF_VERSION))
 ComPtr<IMFSourceReader> r;
 OK(MFCreateSourceReaderFromURL(argv[1],nullptr,&r))
 ComPtr<IMFMediaType> t;
 OK(MFCreateMediaType(&t))
 OK(t->SetGUID(MF_MT_MAJOR_TYPE,MFMediaType_Audio))
 OK(t->SetGUID(MF_MT_SUBTYPE,MFAudioFormat_PCM))
 const auto a=MF_SOURCE_READER_FIRST_AUDIO_STREAM;
 OK(r->SetCurrentMediaType(a,nullptr,t.Get()))
 OK(r->GetCurrentMediaType(a,t.ReleaseAndGetAddressOf()))
 printf("%u %u %u\n",MFGetAttributeUINT32(t.Get(),MF_MT_AUDIO_SAMPLES_PER_SECOND,0),MFGetAttributeUINT32(t.Get(),MF_MT_AUDIO_NUM_CHANNELS,0),MFGetAttributeUINT32(t.Get(),MF_MT_AUDIO_BITS_PER_SAMPLE,0));
 FILE* f=nullptr;fopen_s(&f,"Saved/night.pcm","wb");if(!f)return 2;
 for(;;){
  DWORD flags=0; ComPtr<IMFSample> sample;
  OK(r->ReadSample(a,0,nullptr,&flags,nullptr,&sample))
  if(flags & MF_SOURCE_READERF_ENDOFSTREAM)break;
  if(!sample)continue;
  ComPtr<IMFMediaBuffer> buf;
  OK(sample->ConvertToContiguousBuffer(&buf))
  BYTE* p;DWORD size;
  OK(buf->Lock(&p,nullptr,&size))
  fwrite(p,1,size,f);buf->Unlock();
 }
 fclose(f);return 0;
}
