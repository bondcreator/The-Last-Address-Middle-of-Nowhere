#pragma once

#include "CoreMinimal.h"
#include "Sound/SoundWaveProcedural.h"
#include "HollowAudio.generated.h"

class AActor;
class UAudioComponent;

// Each voice has a private render cursor. The source bytes are shared and
// immutable for the lifetime of the voice, including after owner shutdown.
UCLASS(Transient)
class UHollowPcmWave final : public USoundWaveProcedural
{
    GENERATED_BODY()
public:
    UHollowPcmWave(const FObjectInitializer& Initializer) : Super(Initializer) {}
    TSharedPtr<const TArray<uint8>, ESPMode::ThreadSafe> Samples;
    int32 Cursor = 0;
    virtual int32 OnGeneratePCMAudio(TArray<uint8>& OutAudio, int32 NumSamples) override;
};

class FHollowAudio
{
public:
    void Init(AActor* Owner);
    void Play(FString Name, float Volume = 1.f);
    void Loop(FString Name, float Volume);
    void StopAll();

private:
    UAudioComponent* StartVoice(const FString& Name, float Volume, bool bRepeat);
    TWeakObjectPtr<AActor> Host;
    TMap<FString, TSharedPtr<const TArray<uint8>, ESPMode::ThreadSafe>> Clips;
    TMap<FString, TWeakObjectPtr<UAudioComponent>> Loops;
    TArray<TWeakObjectPtr<UAudioComponent>> Shots;
};
