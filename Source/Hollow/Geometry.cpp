#include "CoreMinimal.h"
#include "Dom/JsonObject.h"
#include "Dom/JsonValue.h"
#include "GameFramework/Actor.h"
#include "Materials/MaterialInterface.h"
#include "ProceduralMeshComponent.h"

namespace HollowGeometry
{
    constexpr double Tile = 115.0;

    // Batch a whole articulated part into at most two draw sections.
    struct FBatch
    {
        TArray<FVector> Points, Normals;
        TArray<FVector2D> UVs;
        TArray<FProcMeshTangent> Tangents;
        TArray<FColor> Colors;
        TArray<int32> Indices;

        FVector Origin, Radius;
        FQuat Rotation;
        FColor Color;
        FVector2D Offset;

        void Vertex(const FVector& P, const FVector& N, const FVector& T, double U, double V)
        {
            Points.Add(Origin + Rotation.RotateVector(P));
            Normals.Add(Rotation.RotateVector(N));
            Tangents.Emplace(Rotation.RotateVector(T), false);
            Colors.Add(Color);
            UVs.Add(Offset + FVector2D(U, V));
        }

        void Tri(int32 A, int32 B, int32 C)
        {
            Indices.Add(A);
            Indices.Add(B);
            Indices.Add(C);
        }

        // Vertex rows run in the U direction. U cross V points out of the surface.
        void GridCell(int32 Start, int32 Stride, bool SouthPole = false, bool NorthPole = false)
        {
            if (!SouthPole) Tri(Start, Start + Stride, Start + 1);
            if (!NorthPole) Tri(Start + 1, Start + Stride, Start + Stride + 1);
        }

        void Box()
        {
            for (int32 Axis = 0; Axis < 3; ++Axis)
            {
                int32 I = (Axis + 1) % 3;
                int32 J = (Axis + 2) % 3;
                if (Radius[I] < Radius[J]) Swap(I, J);
                const double Width = Radius[I], Height = Radius[J];
                const double Repeat = Width > 2.5 * Height ? Tile * 3.0 : Tile;
                for (int32 Sign : {-1, 1})
                {
                    FVector N = FVector::ZeroVector, U = FVector::ZeroVector;
                    N[Axis] = Sign;
                    U[I] = 1;
                    const FVector V = FVector::CrossProduct(N, U);
                    const FVector Face = N * Radius[Axis];
                    const int32 Start = Points.Num();
                    for (int32 Y : {-1, 1})
                    {
                        for (int32 X : {-1, 1})
                        {
                            Vertex(Face + U * (X * Width) + V * (Y * Height), N, U,
                                   X * Width / Repeat, Y * Height / Tile);
                        }
                    }
                    GridCell(Start, 2);
                }
            }
        }

        void Round(bool Sphere)
        {
            const double Size = Radius.GetMax();
            const int32 Slices = Size < 4 ? 8 : Size < 18 ? 16 : Size < 700 ? 24 : 32;
            const int32 Rows = Sphere ? Slices / 2 : 1;
            const double Circumference = UE_DOUBLE_PI * (Radius.X + Radius.Y);
            const double URepeats = FMath::Max(1.0, FMath::RoundToDouble(Circumference / Tile));
            const double VRepeats = Radius.Z * (Sphere ? UE_DOUBLE_PI : 2.0) / Tile;
            for (int32 R = 0; R <= Rows; ++R)
            {
                const double V = double(R) / Rows;
                const double Latitude = UE_DOUBLE_PI * (V - 0.5);
                const double Scale = Sphere ? FMath::Cos(Latitude) : 1.0;
                const double Z = Sphere ? FMath::Sin(Latitude) : 2.0 * V - 1.0;
                for (int32 I = 0; I <= Slices; ++I)
                {
                    const double U = double(I) / Slices;
                    const double Angle = U * 2.0 * UE_DOUBLE_PI;
                    const double X = FMath::Cos(Angle), Y = FMath::Sin(Angle);
                    const FVector P(X * Scale, Y * Scale, Z);
                    // Inverse scale gives the correct normal even for flattened ellipsoids.
                    const FVector N = (FVector(P.X, P.Y, Sphere ? Z : 0.0) / Radius).GetSafeNormal(1.e-20);
                    const FVector T = (FVector(-Y, X, 0) * Radius).GetSafeNormal();
                    Vertex(P * Radius, N, T, U * URepeats, V * VRepeats);
                    if (R < Rows && I < Slices)
                    {
                        GridCell(Points.Num() - 1, Slices + 1, Sphere && R == 0, Sphere && R == Rows - 1);
                    }
                }
            }
            if (Sphere) return;
            // Caps need their own vertices for a hard edge and planar UVs.
            for (int32 Sign : {-1, 1})
            {
                const FVector N(0, 0, Sign);
                const FVector Center = N * Radius.Z;
                const int32 Start = Points.Num();
                Vertex(Center, N, FVector::ForwardVector, 0, 0);
                for (int32 I = 0; I <= Slices; ++I)
                {
                    const double Angle = I * 2.0 * UE_DOUBLE_PI / Slices;
                    const double X = Radius.X * FMath::Cos(Angle), Y = Radius.Y * FMath::Sin(Angle);
                    Vertex(Center + FVector(X, Y * Sign, 0), N, FVector::ForwardVector, X / Tile, Y / Tile);
                    if (I > 0) Tri(Start, Start + I + 1, Start + I);
                }
            }
        }
    };
}

UProceduralMeshComponent* BuildGeometry(AActor* Owner, const TSharedPtr<FJsonObject>& Group,
                                        UMaterialInterface* Matte, UMaterialInterface* Glow)
{
    const auto& PivotData = Group->GetArrayField(TEXT("pivot"));
    const FVector Pivot(PivotData[0]->AsNumber(), PivotData[1]->AsNumber(), PivotData[2]->AsNumber());
    HollowGeometry::FBatch Batches[2];
    FRandomStream Stream(91035);
    for (const auto& Item : Group->GetArrayField(TEXT("shapes")))
    {
        const auto& Data = Item->AsArray();
        if (Data.Num() < 12) continue;
        auto Number = [&Data](int32 I) { return Data[I]->AsNumber(); };
        auto& Batch = Batches[Number(11) != 0 ? 1 : 0];
        Batch.Origin = FVector(Number(0), Number(1), Number(2)) - Pivot;
        Batch.Radius = FVector(Number(3), Number(4), Number(5)) * 0.5;
        if (Batch.Radius.GetMin() <= 0) continue;
        Batch.Rotation = FRotator(Number(7), Number(6), Number(8)).Quaternion();
        // The material reads vertex colors as linear UNorm values.
        Batch.Color = FLinearColor::FromSRGBColor(FColor::FromHex(Data[9]->AsString())).ToFColor(false);
        const double U = Stream.FRand();
        Batch.Offset = FVector2D(U, Stream.FRand());
        const FString Kind = Data[10]->AsString();
        if (Kind == TEXT("box")) Batch.Box();
        else Batch.Round(Kind == TEXT("ball"));
    }

    UProceduralMeshComponent* Mesh = NewObject<UProceduralMeshComponent>(Owner);
    Mesh->SetMobility(EComponentMobility::Movable);
    Mesh->SetupAttachment(Owner->GetRootComponent());
    Mesh->SetRelativeLocation(Pivot);
    Mesh->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    Mesh->SetCanEverAffectNavigation(false);
    for (int32 I = 0; I < 2; ++I)
    {
        const auto& Batch = Batches[I];
        if (Batch.Points.IsEmpty()) continue;
        Mesh->CreateMeshSection(I, Batch.Points, Batch.Indices, Batch.Normals, Batch.UVs,
                                Batch.Colors, Batch.Tangents, false);
        Mesh->SetMaterial(I, I == 0 ? Matte : Glow);
    }
    Mesh->RegisterComponent();
    return Mesh;
}
