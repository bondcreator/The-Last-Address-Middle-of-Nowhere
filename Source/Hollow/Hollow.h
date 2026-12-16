#pragma once
#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "GameFramework/HUD.h"
#include "GameFramework/Pawn.h"
#include "HollowAudio.h"
#include "Hollow.generated.h"

UCLASS()
class AHollowHUD : public AHUD
{
 GENERATED_BODY()
public:
 float Time=0, Hour=17.6f, Flash=0;
 bool Rain=false, Clouds=true;
 FString Prompt,Caption,Pin,Fortune,Notes[4];
 int32 Menu=5;
 virtual void DrawHUD() override;
};

UCLASS()
class AHollowMode : public AGameModeBase
{
 GENERATED_BODY()
public:
 AHollowMode();
};

UCLASS()
class AVisitor : public APawn
{
 GENERATED_BODY()
public:
 AVisitor();
 virtual void BeginPlay() override;
 virtual void Tick(float DeltaSeconds) override;
private:
 FHollowAudio Audio;
 UPROPERTY() TObjectPtr<class UCameraComponent> Eye;
 UPROPERTY() TObjectPtr<class UDirectionalLightComponent> KeyLight;
 UPROPERTY() TObjectPtr<class UExponentialHeightFogComponent> Mist;
 UPROPERTY() TMap<FString,TObjectPtr<class UProceduralMeshComponent>> Parts;
 TMap<FString,FVector> Pivots;
 TArray<FBox> Walls;
 TArray<FString> Fortunes,Clues;
 TArray<FVector> Orbs;
 UPROPERTY() TObjectPtr<class UVolumetricCloudComponent> Clouds;
 UPROPERTY() TObjectPtr<class UPointLightComponent> Curse;
 UPROPERTY() TObjectPtr<class UMaterialInstanceDynamic> Haze;
 UPROPERTY() TObjectPtr<class UProceduralMeshComponent> Wisps;
 void MakeSky();
 TArray<class UPointLightComponent*> Sparks;
 FVector Foot=FVector(-1750,0,0);
 FRotator Aim=FRotator(12,0,0);
 float T=0,Clock=17.6f,TargetHour=17.6f,Walk=0,TalkUntil=0,Attack=0;
 float TrackFade=1.f,TitleTime=0.f;
 bool CrossedThreshold=false;
 bool Spoke=false,HeardCat=false,FromPad=false;
 bool Open[4]={};
 float Swing[4]={};
 bool Clear(FVector P) const;
 void Atmosphere(float Dt,AHollowHUD& UI);
 void Input(float Dt,AHollowHUD& UI,APlayerController& PC);
 void Story(float Dt,AHollowHUD& UI);
 void Say(AHollowHUD& UI,FString Line,float Seconds);
};
