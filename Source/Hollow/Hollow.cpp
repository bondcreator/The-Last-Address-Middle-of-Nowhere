#include "Hollow.h"
#include "Camera/CameraComponent.h"
#include "Components/VolumetricCloudComponent.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/ExponentialHeightFogComponent.h"
#include "Components/PointLightComponent.h"
#include "Components/SkyAtmosphereComponent.h"
#include "GameFramework/PlayerController.h"
#include "GameFramework/PlayerInput.h"
#include "Kismet/GameplayStatics.h"
#include "Kismet/KismetSystemLibrary.h"
#include "ProceduralMeshComponent.h"
#include "Serialization/JsonReader.h"
#include "Serialization/JsonSerializer.h"
#include "Engine/World.h"

IMPLEMENT_PRIMARY_GAME_MODULE(FDefaultGameModuleImpl, Hollow, "Hollow");
UProceduralMeshComponent* BuildGeometry(AActor*,const TSharedPtr<FJsonObject>&,UMaterialInterface*,UMaterialInterface*);
static const FVector Doors[]={{0,0,0},{750,-330,360},{750,330,360},{500,0,360}};
static FString Id(const TCHAR* Prefix,int I){return FString(Prefix)+FString::FromInt(I);}
static float Ease(float V){V=FMath::Clamp(V,0.f,1.f);return V*V*(3-2*V);}

AHollowMode::AHollowMode()
{
 DefaultPawnClass=AVisitor::StaticClass();
 HUDClass=AHollowHUD::StaticClass();
}
AVisitor::AVisitor()
{
 PrimaryActorTick.bCanEverTick=true;
 SetRootComponent(CreateDefaultSubobject<USceneComponent>(TEXT("Basin")));
 Eye=CreateDefaultSubobject<UCameraComponent>(TEXT("Eyes"));
 Eye->SetupAttachment(RootComponent);
 Eye->FieldOfView=86;
 auto& PP=Eye->PostProcessSettings;
 PP.bOverride_VignetteIntensity=true; PP.VignetteIntensity=.48f;
 PP.bOverride_AutoExposureBias=true; PP.AutoExposureBias=0;
 PP.bOverride_BloomIntensity=true; PP.BloomIntensity=.65f;
 KeyLight=CreateDefaultSubobject<UDirectionalLightComponent>(TEXT("Sky light"));
 KeyLight->SetupAttachment(RootComponent);
 KeyLight->SetMobility(EComponentMobility::Movable);
 KeyLight->SetAtmosphereSunLight(true);
 Mist=CreateDefaultSubobject<UExponentialHeightFogComponent>(TEXT("Dust"));
 Mist->SetupAttachment(RootComponent);
 auto* Sky=CreateDefaultSubobject<USkyAtmosphereComponent>(TEXT("Air"));
 Sky->SetupAttachment(RootComponent);
 Clouds=CreateDefaultSubobject<UVolumetricCloudComponent>(TEXT("Storm"));
 Clouds->SetupAttachment(RootComponent);
}
void AVisitor::BeginPlay()
{
 Super::BeginPlay();
 SetActorLocationAndRotation(FVector::ZeroVector,FRotator::ZeroRotator);
 FString Raw;
 const auto Read=[&](const TCHAR* File){
  FFileHelper::LoadFileToString(Raw,*(FPaths::ProjectContentDir()/TEXT("Raw")/File));
  return TJsonReaderFactory<>::Create(Raw);
 };
 const int32 Variant=FMath::RandHelper(4);
 const FString WorldFile=Variant?Id(TEXT("world"),Variant)+TEXT(".json"):TEXT("world.json");
 TSharedPtr<FJsonObject> Data;
 TArray<TSharedPtr<FJsonValue>> Lines;
 if(!FJsonSerializer::Deserialize(Read(*WorldFile),Data) ||
    !FJsonSerializer::Deserialize(Read(TEXT("fortunes.json")),Lines))
 { UE_LOG(LogTemp,Fatal,TEXT("Missing Hollow world data")); return; }
 for(auto& V:Lines)Fortunes.Add(V->AsString());
 auto* Matte=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_Chalk.M_Chalk"));
 auto* Glow=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_Lantern.M_Lantern"));
 for(auto& Pair:Data->GetObjectField(TEXT("groups"))->Values){
  auto* Part=BuildGeometry(this,Pair.Value->AsObject(),Matte,Glow);
  Parts.Add(FString(*Pair.Key),Part);
  Pivots.Add(FString(*Pair.Key),Part->GetRelativeLocation());
  if(FString(*Pair.Key)==TEXT("rain")||FString(*Pair.Key)==TEXT("moon")||FString(*Pair.Key)==TEXT("sun"))
   Part->SetCastShadow(false);
 }
 Parts[TEXT("spell")]->SetVisibility(false);
 for(auto& V:Data->GetArrayField(TEXT("blocks"))){
  auto& A=V->AsArray();
  FVector C(A[0]->AsNumber(),A[1]->AsNumber(),A[2]->AsNumber());
  FVector R(A[3]->AsNumber(),A[4]->AsNumber(),A[5]->AsNumber());
  Walls.Emplace(C-R*.5,C+R*.5);
 }
 auto Lamp=[this](FVector P,FLinearColor Color,float Radius,float Power){
  auto* L=NewObject<UPointLightComponent>(this);
  L->SetupAttachment(RootComponent); L->SetRelativeLocation(P);
  L->SetMobility(EComponentMobility::Movable);
  L->SetCastShadows(Power==2900||Power==2890||Power==2700); L->SetLightColor(Color);
  L->SetIntensityUnits(ELightUnits::Unitless);
  L->SetIntensity(Power*2.15f); L->SetAttenuationRadius(Radius);
  L->RegisterComponent(); return L;
 };
 for(auto& V:Data->GetArrayField(TEXT("lights"))){
  auto& A=V->AsArray();
  Lamp(FVector(A[0]->AsNumber(),A[1]->AsNumber(),A[2]->AsNumber()),FLinearColor::FromSRGBColor(FColor::FromHex(A[3]->AsString())),A[4]->AsNumber(),A[5]->AsNumber());
 }
 auto Sites=Data->GetArrayField(TEXT("spots"));
 for(auto& V:Data->GetArrayField(TEXT("texts"))){
  int I=FMath::RandRange(0,Sites.Num()-1);
  auto& A=Sites[I]->AsArray();
  FVector Pos(A[0]->AsNumber(),A[1]->AsNumber(),92);
  Orbs.Add(Pos); Sites.RemoveAt(I);
  Sparks.Add(Lamp(Pos,FLinearColor(.86f,.94f,1),130,460));
  auto& Choices=V->AsArray();
  Clues.Add(Choices[FMath::RandRange(0,Choices.Num()-1)]->AsString());
 }
 Curse=Lamp(FVector(119,0,486),FLinearColor(1,.01f,.13f),400,0);
 Lamp(FVector(622,20,608),FLinearColor(.53f,.19f,.24f),390,2300);
 if(auto* Base=LoadObject<UMaterialInterface>(nullptr,TEXT("/Engine/EngineSky/VolumetricClouds/m_SimpleVolumetricCloud_Inst.m_SimpleVolumetricCloud_Inst"))){
  auto* CloudMat=UMaterialInstanceDynamic::Create(Base,this);
  CloudMat->SetScalarParameterValue(TEXT("WindMultiplier"),FMath::FRandRange(3.f,7.f));
  CloudMat->SetScalarParameterValue(TEXT("Cloud_GlobalCoverage"),FMath::FRandRange(.72f,.94f));
  Clouds->SetMaterial(CloudMat);
  Clouds->SetLayerBottomAltitude(FMath::FRandRange(.65f,1.8f));
 }
 MakeSky();
 Audio.Init(this);
 Eye->SetRelativeLocationAndRotation(FVector(-1770,-195,144),Aim);
 UE_LOG(LogTemp,Display,TEXT("Hollow loaded %d groups and %d fortunes"),Parts.Num(),Fortunes.Num());
}

bool AVisitor::Clear(FVector P) const
{
 if(P.Size2D()>14500)return false;
 for(auto& B:Walls)
  if(P.Z+171>B.Min.Z&&P.Z+10<B.Max.Z&&P.X>B.Min.X-27&&P.X<B.Max.X+27&&P.Y>B.Min.Y-27&&P.Y<B.Max.Y+27)return false;
 for(int I=0;I<4;I++){
  FVector D=P-Doors[I];
  if(Swing[I]<.75f&&FMath::Abs(D.Z)<170&&FMath::Abs(D.X)<34&&FMath::Abs(D.Y)<99)return false;
 }
 return true;
}
void AVisitor::Say(AHollowHUD& UI,FString Line,float Seconds)
{
 UI.Caption=Line; TalkUntil=T+Seconds;
}
void AVisitor::Input(float Dt,AHollowHUD& UI,APlayerController& PC)
{
 auto Tap=[&](FKey Key){return PC.WasInputKeyJustPressed(Key);};
 if(UI.Menu==4||!UI.Fortune.IsEmpty()){
  if(Tap(EKeys::Q))UKismetSystemLibrary::QuitGame(this,&PC,EQuitPreference::Quit,false);
  if(Tap(EKeys::R)){Audio.StopAll();UGameplayStatics::OpenLevel(this,TEXT("/Engine/Maps/Entry"));}
  if(Tap(EKeys::P))UI.Menu=0;
  return;
 }
 if(T<5.6f||Attack>0)return;
 if(Tap(EKeys::P)){UI.Menu=4;return;}
 if(Tap(EKeys::F1)){UI.Menu=UI.Menu==3?0:3;return;}
 if(Tap(EKeys::Tab)){
  if(UI.Menu==1)UI.Menu=FromPad?2:0;
  else{FromPad=UI.Menu==2;UI.Menu=1;}
  return;
 }
 if(UI.Menu==3){
  if(Tap(EKeys::One))TargetHour=FMath::FRand()*24;
  if(Tap(EKeys::Two))UI.Rain=!UI.Rain;
  if(Tap(EKeys::Three))UI.Clouds=!UI.Clouds;
  if(Tap(EKeys::Four))TargetHour=FMath::Fmod(TargetHour+1,24.f);
  return;
 }
 if(UI.Menu==2){
  const FKey Digits[]={EKeys::Zero,EKeys::One,EKeys::Two,EKeys::Three,EKeys::Four,EKeys::Five,EKeys::Six,EKeys::Seven,EKeys::Eight,EKeys::Nine};
  const FKey Num[]={EKeys::NumPadZero,EKeys::NumPadOne,EKeys::NumPadTwo,EKeys::NumPadThree,EKeys::NumPadFour,EKeys::NumPadFive,EKeys::NumPadSix,EKeys::NumPadSeven,EKeys::NumPadEight,EKeys::NumPadNine};
  for(int I=0;I<10;I++)if((Tap(Digits[I])||Tap(Num[I]))&&UI.Pin.Len()<4){UI.Pin+=FString::FromInt(I);Audio.Play(TEXT("chime"),.12f);}
  if(Tap(EKeys::BackSpace)&&UI.Pin.Len())UI.Pin.LeftChopInline(1);
  if(Tap(EKeys::E)){UI.Menu=0;return;}
  if(Tap(EKeys::Enter)){
   if(UI.Pin==TEXT("2001")){
    UI.Menu=0;Open[3]=true;Say(UI,TEXT("Here we go."),2);
    Audio.Play(TEXT("unlock"));Audio.Play(TEXT("door"));
   }else{UI.Pin.Empty();Audio.Play(TEXT("wrong"),.3f);Say(UI,TEXT("The lock clicks twice. It holds."),2);}
  }
  return;
 }
 if(UI.Menu)return;
 if(!PC.PlayerInput)return;
 float X=PC.PlayerInput->GetRawKeyValue(EKeys::MouseX), Y=PC.PlayerInput->GetRawKeyValue(EKeys::MouseY);
 Aim.Yaw=FRotator::NormalizeAxis(Aim.Yaw+X*.115f);Aim.Pitch=FMath::Clamp(Aim.Pitch+Y*.115,-83.,83.);
 auto Held=[&](FKey K){return int(PC.IsInputKeyDown(K));};
 FVector Delta=FRotator(0,Aim.Yaw,0).RotateVector(FVector(Held(EKeys::W)-Held(EKeys::S),Held(EKeys::D)-Held(EKeys::A),0).GetSafeNormal())*Dt*(Held(EKeys::LeftShift)?405:235);
 FVector Old=Foot;
 for(int Axis=0;Axis<2;Axis++){
  FVector P=Foot;P[Axis]+=Delta[Axis];
  if(P.Y>510&&P.Y<730&&P.X>=150&&P.X<=650)P.Z=(P.X-150)*.72;
  else P.Z=Foot.Z>180?360:0;
  if(FMath::Abs(P.Z-Foot.Z)<24&&Clear(P))Foot=P;
 }
 float Distance=FVector::Dist2D(Old,Foot);
 int Step=int(Walk/98); Walk+=Distance;
 if(int(Walk/98)!=Step)Audio.Play(TEXT("steps"),.35f);
 for(int I=0;I<4;I++){
  if(Open[I]||FVector::Dist(Foot,Doors[I])>155)continue;
  UI.Prompt=I==3?TEXT("E   /   Enter the code"):I==2?TEXT("E   /   Bathroom"):I==1?TEXT("E   /   Bedroom"):TEXT("E   /   Open the door");
  if(Tap(EKeys::E)){
   if(I==3){UI.Menu=2;UI.Pin.Empty();}
   else{Open[I]=true;Audio.Play(TEXT("door"),.75f);}
  }
  break;
 }
}

void AVisitor::Atmosphere(float Dt,AHollowHUD& UI)
{
 float Gap=FMath::Fmod(TargetHour-Clock+36.f,24.f)-12;
 Clock=FMath::Fmod(Clock+FMath::Clamp(Gap,-Dt*2,Dt*2)+24.f,24.f);
 UI.Hour=Clock;
 float A=(Clock-6)*PI/12, SunZ=FMath::Sin(A);
 FVector Sun(FMath::Cos(A)*-.85f,FMath::Cos(A)*.526f,SunZ);
 float Day=Ease((SunZ+.15f)*3.4f);
 KeyLight->SetWorldRotation((-Sun).Rotation());
 KeyLight->SetIntensity((.08f+Day*5.4f)*(UI.Rain?.27f:1.f));
 KeyLight->SetLightColor(FMath::Lerp(FLinearColor(1,.39f,.21f),FLinearColor(1,.92f,.79f),Ease(SunZ*2.2f)));
 Mist->SetFogDensity(UI.Rain?.051f:.018f);
 Mist->SetFogHeightFalloff(.08f);
 Mist->SetFogInscatteringColor(FMath::Lerp(FLinearColor(.022f,.032f,.072f),UI.Rain?FLinearColor(.21f,.24f,.29f):FLinearColor(.72f,.39f,.26f),Day));
 Parts[TEXT("sun")]->SetRelativeLocation(Foot+Sun*21500);
 Parts[TEXT("moon")]->SetRelativeLocation(Foot-Sun*21500);
 Clouds->SetVisibility(UI.Clouds);
 if(Haze){
  Wisps->SetVisibility(UI.Clouds);
  Wisps->SetRelativeLocation(Foot+FVector(0,FMath::Fmod((T+TitleTime)*165,44000.f),0));
  const FLinearColor Dusk(.56f,.31f,.24f), Noon(1.7f,1.63f,1.54f);
  Haze->SetVectorParameterValue(TEXT("Tint"),FMath::Lerp(FLinearColor(.039f,.052f,.093f),UI.Rain?FLinearColor(.25f,.29f,.35f):FMath::Lerp(Dusk,Noon,Ease(SunZ*1.4f)),Day));
 }
 bool Indoors=Foot.X>0&&Foot.X<1200&&FMath::Abs(Foot.Y)<800;
 auto* Drops=Parts[TEXT("rain")].Get();
 Drops->SetVisibility(UI.Rain&&!Indoors);
 Drops->SetRelativeLocation(Foot+FVector(0,0,650-FMath::Fmod(T*1450,520.f)));
 auto Near=[&](FVector Point,float Range){return Ease(1-FVector::Dist(Foot,Point)/Range);};
 float Top=Ease((Foot.Z-305)/55);
 if(UI.Menu==5)return;
 // Night Shift stays on one continuous playback cursor through menu and floor changes.
 if(!CrossedThreshold && Open[3] && Foot.Z>350 && Foot.X<Doors[3].X && FMath::Abs(Foot.Y)<380){
  CrossedThreshold=true;
  UE_LOG(LogTemp,Display,TEXT("Night Shift: fading at chamber threshold"));
 }
 if(CrossedThreshold)TrackFade=FMath::Max(0.f,TrackFade-Dt/.85f);
 Audio.Loop(TEXT("nightshift"),.10f*Ease(TrackFade));
 Audio.Loop(TEXT("rain"),UI.Rain?(Indoors?.052f:.24f):0.f);
 Audio.Loop(TEXT("wind"),Indoors?.038f:.095f);
 Audio.Loop(TEXT("turbine"),Near(FVector(-300,1450,0),1040)*.92f);
 Audio.Loop(TEXT("music"),Top*(.045f+.075f*Near(Doors[3],490)));
 Audio.Loop(TEXT("crow"),Top*Near(FVector(160,300,360),795)*(Open[3]?.52f:.14f));
 Audio.Loop(TEXT("boil"),Near(FVector(1130,-515,0),570)*.68f);
}
void AVisitor::Story(float Dt,AHollowHUD& UI)
{
 auto Spin=[&](FString K,float Yaw,float Roll=0.f){Parts[K]->SetRelativeRotation(FRotator(0,Yaw,Roll));};
 auto Move=[&](FString K,FVector V){Parts[K]->SetRelativeLocation(Pivots[K]+V);};
 Parts[TEXT("backlight")]->SetVisibility(!Open[3]); Spin(TEXT("rotor"),0,-T*37+FMath::Sin(T)*6);
 Spin(TEXT("carDoor"),-72*(Ease((T-.15f)*1.8f)-Ease((T-1.44f)*2.35f)));
 Spin(TEXT("crow"),38*FMath::Sin(T*11),17*FMath::Sin(22*T));
 Move(TEXT("crow"),FVector(0,0,15*FMath::Abs(FMath::Sin(T*9))));
 for(int I=0;I<2;I++){
  float K=FMath::Fmod(T*.43f+I*.47f,1.f);
  Move(Id(TEXT("steam"),I),FVector(8*FMath::Sin(T),0,36*K));
 }
 for(int I=0;I<8;I++){
  Move(Id(TEXT("veil"),I),FVector(19*FMath::Sin(T*2+I),8*FMath::Cos(T+I),13+13*FMath::Sin(T*3+I)));
 }
 if(T>2.16f&&!Spoke){
  Spoke=true;Audio.Play(TEXT("gps"));Say(UI,TEXT("I wonder why my GPS took me here."),3.42f);
 }
 if(!HeardCat&&FVector::Dist(Foot,FVector(-100,-135,0))<240){
  HeardCat=true;Audio.Play(TEXT("cat"));Say(UI,TEXT("You smell just like the last one."),4);
 }
 if(HeardCat)Spin(TEXT("cat"),FMath::Sin(T*1.8f)*16);
 for(int I=0;I<4;I++){
  if(Open[I])Swing[I]=FMath::Min(Swing[I]+Dt*.88f,1.f);
  Spin(Id(TEXT("door"),I),(I==3?96:-96)*Ease(Swing[I]));
  if(!UI.Notes[I].IsEmpty())continue;
  const FString Name=Id(TEXT("orb"),I);
  Move(Name,Orbs[I]+FVector(0,0,12*FMath::Sin(2*T+I)));
  if(Foot.Z<10&&FVector::Dist2D(Foot,Orbs[I])<78){
   UI.Notes[I]=Clues[I];
   Say(UI,FString::Printf(TEXT("%d   /   %s"),I+1,*Clues[I]),5.6f);
   Parts[Name]->SetVisibility(false);Sparks[I]->SetVisibility(false);
   Audio.Play(TEXT("chime"),.68f);
  }
 }
 FVector Camera=Foot+FVector(0,0,163+1.6*FMath::Sin(Walk*.064f));
 FRotator View=Aim;
 if(T<5.6f)View.Yaw+=9*Ease(T/2.1f)*(1-Ease((T-4.3f)/1.3f));
 if(T<2.2f){
  Camera=FMath::Lerp(FVector(-1770,-195,144),Foot+FVector(0,0,163),Ease((T-.46f)/1.28f));
  Camera.Z+=18*FMath::Sin(Ease((T-.85f)/.78f)*PI)-12*FMath::Sin(Ease((T-1.5f)/.43f)*PI);
  View.Yaw+=55*FMath::Sin(Ease(T/2.1f)*PI);
  View.Pitch-=27*FMath::Sin(Ease(T/2.1f)*PI);
 }
 if(Open[3]&&FVector::Dist(Foot,FVector(55,0,360))<266){
  if(Attack==0)Audio.Play(TEXT("spell"),.83f);
  Attack+=Dt;
  FVector Face(55,0,544);
  View=FMath::Lerp(Aim,(Face-Camera).Rotation(),Ease(Attack/.46f));
  Spin(TEXT("witch"),(180+(Foot-Face).Rotation().Yaw)*Ease(Attack/.84f));
  auto* Spell=Parts[TEXT("spell")].Get();
  Spell->SetVisibility(Attack>.8f);
  float L=Ease((Attack-1.06f)/.85f);
  Spell->SetRelativeLocation(FMath::Lerp(FVector(119,0,486),Camera,L));
  Spin(TEXT("spell"),T*205);
  UI.Flash=UI.Fortune.IsEmpty()?Ease((Attack-1.56f)*3.3f):0.f;
  Curse->SetRelativeLocation(Spell->GetRelativeLocation());
  Curse->SetIntensity(4500*Ease(Attack-.45f));
  if(Attack>2.16f&&UI.Fortune.IsEmpty()){
   UI.Flash=0; UI.Fortune=Fortunes[FMath::RandHelper(Fortunes.Num())];Audio.StopAll();
   Audio.Play(TEXT("chime"),.28f);
  }
 }
 Eye->SetRelativeLocationAndRotation(Camera,View);
}
void AVisitor::Tick(float DeltaSeconds)
{
 Super::Tick(DeltaSeconds);
 APlayerController* PC=Cast<APlayerController>(Controller);
 AHollowHUD* H=PC?Cast<AHollowHUD>(PC->GetHUD()):nullptr;
 if(!H)return;
 const float Dt=FMath::Min(DeltaSeconds,.05f);
 if(H->Menu==5){
  if(TitleTime==0)PC->SetInputMode(FInputModeGameOnly());
  TitleTime+=Dt;
  Atmosphere(Dt,*H);
  Eye->SetRelativeLocationAndRotation(FVector(-3220,540,207),FRotator(7,10+.8f*FMath::Sin(TitleTime*.18f),0));
  Parts[TEXT("rotor")]->SetRelativeRotation(FRotator(0,0,-TitleTime*37));
  if(PC->WasInputKeyJustPressed(EKeys::Q)){UKismetSystemLibrary::QuitGame(this,PC,EQuitPreference::Quit,false);return;}
  bool Start=PC->WasInputKeyJustPressed(EKeys::Enter)||PC->WasInputKeyJustPressed(EKeys::SpaceBar)||PC->WasInputKeyJustPressed(EKeys::LeftMouseButton);
#if !UE_BUILD_SHIPPING
  if(FParse::Param(FCommandLine::Get(),TEXT("HollowReview"))){
   if(TitleTime>=1.f&&TitleTime-Dt<1.f)FScreenshotRequest::RequestScreenshot(FPaths::ProjectSavedDir()/TEXT("Title.png"),true,false);
   Start=TitleTime>1.5f;
  }
#endif
  if(!Start)return;
  H->Menu=0;
  Audio.Play(TEXT("car"));
 }
 H->Prompt.Empty();
 Input(Dt,*H,*PC);
 if(H->Menu==4||(!H->Fortune.IsEmpty()&&!FParse::Param(FCommandLine::Get(),TEXT("HollowReview"))))return;
 T+=Dt;H->Time=T;
 if(T>TalkUntil)H->Caption.Empty();
 if(H->Fortune.IsEmpty()){
  Atmosphere(Dt,*H);
  Story(Dt,*H);
 }
#if !UE_BUILD_SHIPPING
 if(FParse::Param(FCommandLine::Get(),TEXT("HollowReview"))){
  static int Stage=0;
  const float Times[]={.3f,4.f,6.3f,7.4f,8.4f,9.4f,10.4f,11.5f,12.6f,13.8f,15.3f,16.6f,18.2f};
  if(Stage>=13){UKismetSystemLibrary::QuitGame(this,PC,EQuitPreference::Quit,false);return;}
  if(T>Times[Stage]){
   FScreenshotRequest::RequestScreenshot(FPaths::ProjectSavedDir()/Id(TEXT("Review"),Stage)+TEXT(".png"),true,false);
   Stage++;
  }
  switch(Stage){
   case 2:Foot=FVector(-760,0,0);Aim=FRotator(24,0,0);break;
   case 3:Foot=FVector(-205,-56,0);Aim=FRotator(-30,-25,0);Open[0]=true;break;
   case 4:Foot=FVector(87,0,0);Aim=FRotator(-5,-23,0);break;
   case 5:Foot=FVector(-2780,240,0);Clock=TargetHour=13;Aim=FRotator(26,4,0);break;
   case 6:Clock=TargetHour=17.6f;Foot=FVector(695,0,360);Aim=FRotator(-18,180,0);break;
   case 7:Foot=FVector(-2200,460,0); Aim=FRotator(3,-9,0); H->Rain=true;Clock=TargetHour=21;break;
   case 8:H->Rain=false;Clock=TargetHour=17.6f;H->Menu=0;Open[3]=true;Foot=FVector(635,0,360);Aim=FRotator(-5,180,0);break;
   case 9:Foot=FVector(409,0,360);break;
   case 10:Foot=FVector(298,0,360);break;
  }
 }
#endif
}





// Two continuous periods of windblown stratus. A circular noise coordinate
// keeps the pattern seamless when the travelling sheet wraps around.
void AVisitor::MakeSky()
{
 auto* Base=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_Cirrus.M_Cirrus"));
 if(!Base)return;
 Haze=UMaterialInstanceDynamic::Create(Base,this);
 Wisps=NewObject<UProceduralMeshComponent>(this);
 Wisps->SetupAttachment(RootComponent);
 Wisps->SetCollisionEnabled(ECollisionEnabled::NoCollision);
 Wisps->SetCastShadow(false);
 TArray<FVector> Points,Normals;
 TArray<FVector2D> UV;
 TArray<FProcMeshTangent> Tangents;
 TArray<FColor> Colors;
 TArray<int32> Indices;
 constexpr int N=224;
 const FVector Seed(FMath::FRand()*80,FMath::FRand()*80,FMath::FRand()*80);
 for(int I=0;I<=N;I++)for(int J=0;J<=2*N;J++){
  const float U=float(I)/N,V=float(J)/N, Angle=V*2*PI;
  const FVector P=Seed+FVector(U*7,1.33*FMath::Cos(Angle),1.33*FMath::Sin(Angle));
  float D=0;
  for(int O=1;O<=16;O*=2)D+=FMath::PerlinNoise3D(P*O)/FMath::Pow(float(O),.74f);
  const float Density=Ease((D+.19f)*1.75f);
  const float X=44000*(U-.5f), Y=44000*(V-1.5f);
  Points.Emplace(X,Y,3400-D*460);
  const uint8 Shade=uint8(235-Density*144);
  Colors.Emplace(Shade,Shade,Shade,uint8(205*Density*Ease((22000-FMath::Abs(X))/5800)));
  if(I<N&&J<2*N){
   int K=Points.Num()-1,M=K+2*N+1;
   Indices.Append({K,M,K+1,M,M+1,K+1});
  }
 }
 Wisps->CreateMeshSection(0,Points,Indices,Normals,UV,Colors,Tangents,false);
 Wisps->SetMaterial(0,Haze);
 Wisps->RegisterComponent();
}
