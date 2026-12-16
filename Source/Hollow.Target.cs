using UnrealBuildTool;
public class HollowTarget : TargetRules
{
 public HollowTarget(TargetInfo Target) : base(Target)
 {
  Type = TargetType.Game;
  DefaultBuildSettings = BuildSettingsVersion.Latest;
  IncludeOrderVersion = EngineIncludeOrderVersion.Latest;
  ExtraModuleNames.Add("Hollow");
 }
}
