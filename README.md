# The Last Address • Middle of Nowhere

Your GPS brings you to a lone farmhouse in the desert. Someone is watching from the upstairs window. Find four lights, solve their riddles, and open the last door.

**[Download for Windows](https://github.com/bondcreator/The-Last-Address-Middle-of-Nowhere/releases/download/v0.1.0-playtest.1/The-Last-Address-Music10.zip)** · [All downloads](https://github.com/bondcreator/The-Last-Address-Middle-of-Nowhere/releases)

Extract the entire ZIP (329 MB) and double-click **Hollow.exe**. Keep the **Engine** and **Hollow** folders beside it. Press Enter, Space, or left-click to start. You don’t need Unreal Editor to play.

![The farmhouse and windmill at sunset, with the witch watching from the red window](Farmhouse.png)

## Playing

The title screen lists all controls. Headphones help you hear the windmill and the music upstairs. The final encounter includes a brief bright pink flash.

| Input | Action |
| --- | --- |
| W A S D and mouse | Walk and look |
| Left Shift | Move faster |
| E | Open a nearby door, use the lock or leave the keypad |
| Tab | Read the journal in clue order, then return |
| 0–9, Backspace, Enter | Type, correct and submit the code |
| F1 | Open or close developer controls |
| 1, 2, 3, 4 with F1 menu open | Random hour, summer or rain, moving clouds on or off, advance an hour |
| P | Pause or resume |
| R or Q when paused or at the ending | Replay or quit |

Walk through the white lights downstairs. Each clue has a fixed place in the journal even when you discover them out of order. The stairs are on your right as you enter. Once inside the last room, approach the window.

## Night Shift

Mind and original music by Satya Karthik Bhadrachalam. NIGHT SHIFT starts in the pickup, loops at 10% linear gain, and fades out over 0.85 seconds when you enter the final room. The stair cue remains separate. The packaged game reads the converted WAV directly.

Tools/DecodeTrack.cpp uses Windows Media Foundation to read the original 48 kHz stereo MP3 into Saved/night.pcm. Tools/track.py resamples it to the same 22.05 kHz mono PCM format used by the other game sounds. The converted track is already included.

## Project

Open Hollow.uproject with Unreal 5.9 and press Play. The empty Entry map is intentional. AVisitor constructs the 3D scene at runtime. The playable scene lives in Content/Raw/world*.json and Content/Art, with geometry assembly in Source/Hollow/Geometry.cpp. Editing the empty level will not edit the generated house.

The game chooses one of four furnished variants and samples four different orb sites from twelve per play. It randomizes each riddle and the ending separately. Furniture details, dressing and animal placement vary between generated scenes. The architectural plan stays fixed.

### Local build

Use PowerShell in the project folder. Adjust the engine path for your installation.

```powershell
$engine = "$HOME\Epic Games\UE_5.9\Engine"
& "$engine\Build\BatchFiles\Build.bat" HollowEditor Win64 Development "-Project=$PWD\Hollow.uproject" -WaitMutex
& "$engine\Build\BatchFiles\RunUAT.bat" BuildCookRun "-project=$PWD\Hollow.uproject" -noP4 -platform=Win64 -clientconfig=Development -build -cook -map=/Engine/Maps/Entry -stage -pak -archive "-archivedirectory=$PWD\BuildOutput\NightShift" -unattended -nocompileeditor
```

Node is only needed to regenerate or validate source data. No npm packages are required.

- Run `node scene.mjs` to rebuild the base world after editing house.mjs, outside.mjs or scene.mjs. Run again with arguments 1, 2 and 3 to regenerate the other three. This changes the randomized details.
- Run `node Tools/check.mjs` with the same optional number to check traversal through the layout, all clue sites, the room lock and the fortune count.
- Tools/sound.mjs generates the effects and score. The optional --speech flag uses Microsoft David and Zira for temporary dialogue. Existing WAV files are included.
- The Unreal Python scripts in Tools created the material assets. They are already saved. Only use materials.py on an empty Art folder, then run grain.py and clouds.py with commandlet rendering enabled.
- For a scripted visual test launch the Development executable with `-HollowReview -RenderOffscreen -windowed -ResX=1280 -ResY=720`. It moves the camera to preset positions, saves Review images under Saved and exits. This bypasses normal progression and does not exercise physical keyboard or mouse input.

## Playtest notes

<details>
<summary>Show the puzzle solution</summary>

The default PIN is **2001**. The riddles suggest a pair, two absences and a single object. A correct guess also works without collecting the lights.

</details>

For a release pass, replace the temporary synthetic dialogue with cleared performances, review model and material fidelity, test first-run controls, audio levels and performance on other PCs, and create a separate Shipping build. The development build includes debug controls. The Windows ZIP excludes debug symbols. No store upload or Steam integration is included.
