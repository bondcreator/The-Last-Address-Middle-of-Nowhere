#include "HollowAudio.h"

#include "Components/AudioComponent.h"
#include "GameFramework/Actor.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"

namespace HollowPcm
{
    constexpr int32 Rate = 22050;
    constexpr int32 Header = 44;

    // Only accept the canonical fixed-format mono PCM16 files from sound.mjs.
    bool Valid(const TArray<uint8>& Data)
    {
        static constexpr uint8 Format[] = {
            'W','A','V','E','f','m','t',' ',16,0,0,0,1,0,1,0,
            0x22,0x56,0,0,0x44,0xac,0,0,2,0,16,0,'d','a','t','a'
        };
        if (Data.Num() <= Header || Data.Num() % 2 != 0) return false;
        uint32 Size;
        FMemory::Memcpy(&Size, Data.GetData() + 40, sizeof(Size));
        return Size == uint32(Data.Num() - Header) &&
            FMemory::Memcmp(Data.GetData(), "RIFF", 4) == 0 &&
            FMemory::Memcmp(Data.GetData() + 8, Format, sizeof(Format)) == 0;
    }
}

int32 UHollowPcmWave::OnGeneratePCMAudio(TArray<uint8>& OutAudio, int32 NumSamples)
{
    // Render directly on the audio thread. Even a long game-thread hitch
    // cannot empty a queue, and a loop can wrap in the middle of a buffer.
    const int32 Bytes = NumSamples * 2;
    OutAudio.SetNumUninitialized(Bytes, EAllowShrinking::No);
    int32 Written = 0;
    while (Samples && Written < Bytes && Cursor < Samples->Num())
    {
        const int32 Count = FMath::Min(Bytes - Written, Samples->Num() - Cursor);
        FMemory::Memcpy(OutAudio.GetData() + Written, Samples->GetData() + Cursor, Count);
        Written += Count;
        Cursor += Count;
        if (bLooping && Cursor == Samples->Num()) Cursor = 0;
    }
    if (Written < Bytes) FMemory::Memzero(OutAudio.GetData() + Written, Bytes - Written);
    return NumSamples;
}

void FHollowAudio::Init(AActor* Owner)
{
    StopAll();
    Host = Owner;
    Clips.Reset();
    const TCHAR* Names[] = {
        TEXT("nightshift"), TEXT("wind"), TEXT("turbine"), TEXT("rain"), TEXT("music"), TEXT("crow"),
        TEXT("boil"), TEXT("steps"), TEXT("door"), TEXT("chime"), TEXT("wrong"),
        TEXT("unlock"), TEXT("spell"), TEXT("car"), TEXT("gps"), TEXT("cat")
    };
    for (const TCHAR* Name : Names)
    {
        auto Data = MakeShared<TArray<uint8>, ESPMode::ThreadSafe>();
        const FString File = FPaths::ProjectContentDir() / TEXT("Raw") / (FString(Name) + TEXT(".wav"));
        if (!FFileHelper::LoadFileToArray(*Data, *File) || !HollowPcm::Valid(*Data))
        {
            UE_LOG(LogTemp, Warning, TEXT("Missing or invalid game sound %s"), *File);
            continue;
        }
        Data->RemoveAt(0, HollowPcm::Header, EAllowShrinking::No);
        Clips.Add(FString(Name), Data);
    }
}

UAudioComponent* FHollowAudio::StartVoice(const FString& Name, float Volume, bool bRepeat)
{
    AActor* Actor = Host.Get();
    const auto* Clip = Clips.Find(Name);
    if (!Actor || !Actor->GetWorld() || !Clip || Volume <= 0.f) return nullptr;

    UAudioComponent* Voice = NewObject<UAudioComponent>(Actor);
    Voice->SetAutoActivate(false);
    Voice->bStopWhenOwnerDestroyed = true;
    Voice->bAutoDestroy = true;
    Voice->bAllowSpatialization = false;
    UHollowPcmWave* Wave = NewObject<UHollowPcmWave>(Voice);
    Wave->Samples = *Clip;
    Wave->NumChannels = 1;
    Wave->SetSampleRate(HollowPcm::Rate);
    Wave->bLooping = bRepeat;
    Wave->Duration = Wave->Samples->Num() / (2.f * HollowPcm::Rate);
    Wave->VirtualizationMode = EVirtualizationMode::PlayWhenSilent;
    Voice->SetSound(Wave);
    Voice->SetVolumeMultiplier(Volume);
    Voice->RegisterComponent();
    Voice->Play();
    if (!Voice->IsPlaying())
    {
        Voice->DestroyComponent();
        return nullptr;
    }
    // Procedural voices don't signal EOF. Schedule termination on the audio
    // clock so even the last sound of the game releases its component.
    if (!bRepeat) Voice->StopDelayed(Wave->Duration + .06f);
    return Voice;
}

void FHollowAudio::Play(FString Name, float Volume)
{
    Shots.RemoveAllSwap([](const TWeakObjectPtr<UAudioComponent>& V) { return !V.IsValid(); });
    if (UAudioComponent* V = StartVoice(Name, Volume, false)) Shots.Add(V);
}

void FHollowAudio::Loop(FString Name, float Volume)
{
    auto& Slot = Loops.FindOrAdd(Name);
    if (UAudioComponent* V = Slot.Get(); V && V->IsPlaying())
    {
        V->SetVolumeMultiplier(FMath::Max(Volume, 0.f));
        return;
    }
    if (Volume > 0.f) Slot = StartVoice(Name, Volume, true);
}

void FHollowAudio::StopAll()
{
    for (const auto& Pair : Loops)
        if (UAudioComponent* V = Pair.Value.Get()) V->Stop();
    for (const auto& Shot : Shots)
        if (UAudioComponent* V = Shot.Get()) V->Stop();
    Loops.Reset();
    Shots.Reset();
}
