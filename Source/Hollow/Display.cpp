#include "Hollow.h"
#include "Engine/Canvas.h"
#include "Engine/Engine.h"
#include "Engine/Font.h"
#include "CanvasItem.h"
#include "Styling/CoreStyle.h"

struct FHollowLabel final : FCanvasTextItem
{
    using FCanvasTextItem::FCanvasTextItem;
    using FCanvasTextItem::GetTextSize;
};

void AHollowHUD::DrawHUD()
{
    Super::DrawHUD();
    if (!Canvas || !GEngine || Canvas->SizeX < 1 || Canvas->SizeY < 1) return;
    // Use centered design coordinates so ultrawide and small PIE windows share a safe area.
    const float CX = Canvas->SizeX * .5f, CY = Canvas->SizeY * .5f;
    const float S = FMath::Min(CX / 640.f, CY / 420.f);
    const float Bottom = CY / S;
    UFont* Face = GEngine->GetLargeFont();
    if (!Face) Face = GEngine->GetMediumFont();
    const FLinearColor Ivory(.96f,.86f,.70f), Gold(.82f,.49f,.22f), Ash(.64f,.59f,.55f);
    const FLinearColor Red(1.f,.115f,.11f), Ink(.009f,.005f,.01f,.97f), Rule(.23f,.115f,.069f);
    const auto Box = [&](float X,float Y,float W,float H,FLinearColor Color)
    {
        DrawRect(Color,CX+S*(X-W*.5f),CY+S*(Y-H*.5f),S*W,S*H);
    };
    const auto Stroke = [&](float X,float Y,float EndX,float EndY,FLinearColor Color,float Weight=1.f)
    {
        DrawLine(CX+S*X,CY+S*Y,CX+S*EndX,CY+S*EndY,Color,FMath::Max(1.f,S*Weight));
    };
    const auto Screen = [&](FLinearColor Color)
    {
        DrawRect(Color,0,0,CX*2,CY*2);
    };
    const auto TextAt = [&](const FString& Value,float X,float Y,float Height,FLinearColor Color,float Limit=1110.f)
    {
        if (Value.IsEmpty()) return;
        const int32 Size=FMath::Max(10,FMath::RoundToInt(Height*S*.65f));
        const FSlateFontInfo FontInfo=FCoreStyle::GetDefaultFontStyle(Height>45?TEXT("Bold"):TEXT("Regular"),Size);
        FHollowLabel Label(FVector2D::ZeroVector,FText::FromString(Value),Face,Color);
        Label.SlateFontInfo=FontInfo;
        const FVector2D Extent=Label.GetTextSize(1.f);
        const double Fit=FMath::Min(1.0,Limit*S/FMath::Max(Extent.X,1.0));
        Label.Scale=FVector2D(Fit,Fit);
        Label.Position=FVector2D(FMath::RoundToDouble(CX+X*S-Extent.X*Fit*.5),FMath::RoundToDouble(CY+Y*S-Extent.Y*Fit*.5));
        Label.EnableShadow(FLinearColor(0,0,0,.91f),FVector2D(S,2*S));
        Canvas->DrawItem(Label);
    };
    // A compass rose with the pupil of a cat, reused as the lock's seal.
    const auto Seal = [&](float Y,float R,float Origin=0.f)
    {
        const auto Mark = [&](float X,float Y0,float EndX,float EndY,FLinearColor Color,float Weight=1.f)
        {
            Stroke(Origin+X,Y0,Origin+EndX,EndY,Color,Weight);
        };
        for (int32 Sign : {-1,1})
        {
            Mark(Sign*R*1.6f,Y,Sign*R*2.9f,Y,Rule);
            Mark(Sign*R*1.28f,Y,0,Y-R*.96f,Rule);
            Mark(Sign*R*1.28f,Y,0,Y+R*.96f,Rule);
            Mark(0,Y+Sign*R*.66f,0,Y+Sign*R*1.18f,Gold,1.4f);
            for (int32 I=0;I<32;++I)
            {
                const float A=I/16.f-1.f, B=(I+1)/16.f-1.f;
                Mark(A*R,Y+Sign*(1-A*A)*R*.42f,B*R,Y+Sign*(1-B*B)*R*.42f,Gold,1.5f);
                Mark(A*R*.29f,Y+Sign*FMath::Sqrt(1-A*A)*R*.29f,
                       B*R*.29f,Y+Sign*FMath::Sqrt(1-B*B)*R*.29f,Red,2.f);
            }
            Mark(0,Y-R*.27f,Sign*R*.057f,Y,Red,2.f);
            Mark(0,Y+R*.27f,Sign*R*.057f,Y,Red,2.f);
        }
    };
    const auto Frame = [&](float W,float H,const FString& Title)
    {
        Screen(FLinearColor(0,0,0,.48f));
        Box(0,0,W,H,Ink);
        for (int32 Side : {-1,1})
        {
            Box(0,Side*(H*.5f-10),W-20,1,Rule);
            Box(Side*(W*.5f-10),0,1,H-20,Rule);
            for (int32 End : {-1,1})
                Stroke(Side*(W*.5f-10),End*(H*.5f-38),Side*(W*.5f-38),End*(H*.5f-10),Gold);
        }
        Seal(-H*.5f+55,25);
        TextAt(Title,0,-H*.5f+114,36,Ivory,W-90);
    };
    const auto Plate = [&](const FString& Value,float Y,float Height,FLinearColor Color)
    {
        if (Value.IsEmpty()) return;
        float TW=0,TH=0;
        GetTextSize(Value,TW,TH,Face);
        const float Width = FMath::Min(1110.f,TW*Height/FMath::Max(TH,1.f))+62;
        Box(0,Y,Width,Height+26,FLinearColor(.003f,.001f,.004f,.85f));
        Box(0,Y+Height*.5f+13,Width*.73f,1,Rule);
        TextAt(Value,0,Y,Height,Color);
    };

    if (!Fortune.IsEmpty())
    {
        Screen(FLinearColor(.004f,.001f,.004f));
        constexpr float LeftX=-272.f;
        Seal(-180,72,LeftX);
        TextAt(TEXT("Y O U R   F O R T U N E"),LeftX,-48,23,Gold);
        // Balance longer fortunes across two lines at a word boundary.
        int32 Split=INDEX_NONE;
        if (Fortune.Len()>32)
        {
            for (int32 I=1;I<Fortune.Len()-1;++I)
                if (Fortune[I]==TEXT(' ') && FMath::Abs(I*2-Fortune.Len())<FMath::Abs(Split*2-Fortune.Len()))
                    Split=I;
        }
        if (Split!=INDEX_NONE)
        {
            TextAt(Fortune.Left(Split),LeftX,33,38,Ivory,654);
            TextAt(Fortune.Mid(Split+1),LeftX,84,38,Ivory,654);
        }
        else TextAt(Fortune,LeftX,58,38,Ivory,654);
        Box(LeftX,179,128,1,Rule);
        TextAt(TEXT("T H E   L A S T   A D D R E S S"),LeftX,222,21,Gold);
        Box(95,0,1,565,Rule);
        TextAt(TEXT("C R E D I T S"),368,-256,28,Gold);
        Box(368,-217,454,1,Rule);
        const auto Credit = [&](float Y,const TCHAR* JobTitle,const TCHAR* Person)
        {
            TextAt(JobTitle,208,Y,24,Ash,152);
            TextAt(Person,455,Y,25,Ivory,312);
        };
        const TCHAR* Author=TEXT("Satya Karthik Bhadrachalam");
        Credit(-179,TEXT("Mind"),Author);
        Credit(-137,TEXT("Background music"),Author);
        Box(368,-100,454,1,Rule);
        const TCHAR* Roles[]={TEXT("Development"),TEXT("Asset creation"),TEXT("Lighting"),
                             TEXT("Code"),TEXT("Sound effects"),TEXT("Testing"),TEXT("Bug creation")};
        for (int32 I=0;I<7;++I) Credit(-64+39*I,Roles[I],TEXT("Clankers"));
        Box(368,207,454,1,Rule);
        TextAt(TEXT("The cat negotiated a separate contract."),368,250,23,Gold,464);
        TextAt(TEXT("[R]  Return to the car           [Q]  Quit"),0,Bottom-68,24,Ash);
    }
    else if (Menu==5)
    {
        Screen(FLinearColor(.004f,.001f,.008f,.32f));
        constexpr float TitleX=-272.f;
        Seal(-237,48,TitleX);
        TextAt(TEXT("T H E    L A S T"),TitleX,-133,49,Gold,570);
        TextAt(TEXT("A D D R E S S"),TitleX,-49,102,Ivory,610);
        Box(TitleX,37,184,2,Gold);
        Box(TitleX,208,522,119,Ink);
        Box(TitleX,149,522,2,Gold);
        TextAt(TEXT("S T A R T   G A M E"),TitleX,188,32,Ivory);
        TextAt(TEXT("[ Enter   /   Space   /   Left click ]"),TitleX,232,25,Gold);
        TextAt(TEXT("[ Q ]   Quit"),TitleX,305,24,Ivory);

        constexpr float PanelX=363.f;
        Box(PanelX,0,510,744,Ink);
        Box(PanelX,-370,510,2,Gold);
        Box(PanelX,370,510,2,Rule);
        const auto Section = [&](float Y,const TCHAR* Label)
        {
            Box(PanelX,Y+24,438,1,Rule);
            TextAt(Label,PanelX,Y,25,Gold,430);
        };
        const auto KeyRow = [&](float Y,const TCHAR* Binding,const TCHAR* Action)
        {
            TextAt(Binding,221,Y,24,Gold,150);
            TextAt(Action,446,Y,24,Ivory,268);
        };
        Section(-332,TEXT("C O N T R O L S"));
        KeyRow(-282,TEXT("W A S D"),TEXT("Move"));
        KeyRow(-249,TEXT("Mouse"),TEXT("Look around"));
        KeyRow(-216,TEXT("Left Shift"),TEXT("Run"));
        KeyRow(-183,TEXT("E"),TEXT("Interact"));
        KeyRow(-150,TEXT("Tab"),TEXT("Journal"));
        KeyRow(-117,TEXT("P"),TEXT("Pause / resume"));
        KeyRow(-84,TEXT("R  /  Q"),TEXT("Restart / quit in pause"));
        Section(-34,TEXT("K E Y P A D"));
        KeyRow(15,TEXT("0 - 9"),TEXT("Enter digits"));
        KeyRow(48,TEXT("Backspace"),TEXT("Erase last digit"));
        KeyRow(81,TEXT("Enter  /  E"),TEXT("Submit / step away"));
        Section(132,TEXT("D E V E L O P E R"));
        KeyRow(181,TEXT("F1"),TEXT("Open / close menu"));
        KeyRow(214,TEXT("1"),TEXT("Random hour"));
        KeyRow(247,TEXT("2"),TEXT("Rain / summer"));
        KeyRow(280,TEXT("3"),TEXT("Clouds on / off"));
        KeyRow(313,TEXT("4"),TEXT("Advance one hour"));
    }
    else if (Menu==1)
    {
        Frame(1120,630,TEXT("T H E   F O U R   L I G H T S"));
        TextAt(TEXT("One digit per light. Read from top to bottom."),0,-143,24,Ash);
        const TCHAR* Marks[] = {TEXT("I"),TEXT("II"),TEXT("III"),TEXT("IV")};
        for (int32 I=0;I<4;++I)
        {
            const float Y=-66.f+85.f*I;
            Box(0,Y-42,984,1,Rule);
            TextAt(Marks[I],-459,Y,28,Gold);
            if (Notes[I].IsEmpty()) TextAt(TEXT("Still hidden"),36,Y,25,Ash);
            else TextAt(Notes[I],36,Y,29,Ivory,862);
        }
        Box(0,231,984,1,Rule);
        TextAt(TEXT("[TAB]   Close journal"),0,268,23,Gold);
    }
    else if (Menu==2)
    {
        Frame(800,486,TEXT("T H E   S E A L"));
        for (int32 I=0;I<4;++I)
        {
            const float X=(I-1.5f)*108.f;
            Box(X,-28,86,100,FLinearColor(.036f,.014f,.026f));
            Box(X,22,86,2,I==Pin.Len()?Red:Rule);
            if (I<Pin.Len()) TextAt(Pin.Mid(I,1),X,-28,67,Ivory);
        }
        TextAt(Caption.IsEmpty()?FString(TEXT("Enter four digits")):Caption,0,68,27,Gold,730);
        TextAt(TEXT("[0-9]   Type        [ENTER]   Submit        [BACKSPACE]   Erase"),0,131,23,Ivory,724);
        TextAt(TEXT("[TAB]   Journal           [E]   Step away"),0,185,23,Ash);
    }
    else if (Menu==3)
    {
        Frame(684,542,TEXT("D E V E L O P E R"));
        const int32 Minutes=FMath::RoundToInt(Hour*60.f)%1440;
        const FString Labels[]={TEXT("Random time"),TEXT("Weather"),TEXT("Clouds"),TEXT("Advance time")};
        const FString Values[]={FString::Printf(TEXT("%02d:%02d"),Minutes/60,Minutes%60),
            Rain?TEXT("Rain"):TEXT("Summer"),Clouds?TEXT("Moving"):TEXT("Off"),TEXT("+1 hour")};
        for (int32 I=0;I<4;++I)
        {
            const float Y=-74.f+66.f*I;
            Box(0,Y-33,540,1,Rule);
            TextAt(FString::Printf(TEXT("[%d]"),I+1),-225,Y,26,Gold);
            TextAt(Labels[I],-43,Y,27,Ivory);
            TextAt(Values[I],192,Y,26,Gold);
        }
        Box(0,157,540,1,Rule);
        TextAt(TEXT("[F1]   Close developer menu"),0,211,23,Ash);
    }
    else if (Menu==4)
    {
        Frame(716,498,TEXT("T H E   L A S T   A D D R E S S"));
        TextAt(TEXT("P A U S E D"),0,-72,21,Gold);
        Box(0,-23,405,1,Rule);
        TextAt(TEXT("[P]   Resume"),0,28,30,Ivory);
        TextAt(TEXT("[R]   Restart"),0,91,30,Ivory);
        TextAt(TEXT("[Q]   Quit"),0,154,30,Ivory);
    }
    else
    {
        if (Time<5.6f)
        {
            const float Bar=Bottom*.17f*FMath::Clamp((5.6f-Time)/.8f,0.f,1.f);
            DrawRect(FLinearColor::Black,0,0,CX*2,Bar*S);
            DrawRect(FLinearColor::Black,0,2*CY-Bar*S,CX*2,Bar*S);
        }
        else
        {
            Box(0,0,5,5,FLinearColor(0,0,0,.55f));
            Box(0,0,3,3,Ivory);
        }
        Plate(Prompt,Bottom-207,26,Gold);
        Plate(Caption,Bottom-125,32,Ivory);
    }
    if (Flash>0.f) Screen(FLinearColor(1.f,.11f,.35f,FMath::Clamp(Flash,0.f,1.f)));
}
