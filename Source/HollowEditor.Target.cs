using UnrealBuildTool;
public class HollowEditorTarget : TargetRules
{
 public HollowEditorTarget(TargetInfo Target) : base(Target)
 {
  Type = TargetType.Editor;
  DefaultBuildSettings = BuildSettingsVersion.Latest;
  IncludeOrderVersion = EngineIncludeOrderVersion.Latest;
  ExtraModuleNames.Add("Hollow");
 }
}
