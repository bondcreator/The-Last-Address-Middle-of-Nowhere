using UnrealBuildTool;
public class Hollow : ModuleRules
{
 public Hollow(ReadOnlyTargetRules Target) : base(Target)
 {
  PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;
  PublicDependencyModuleNames.AddRange(new[]{"Core","CoreUObject","Engine","InputCore","Json","AudioExtensions","SlateCore","ProceduralMeshComponent"});
 }
}
