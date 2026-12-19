# Test voice for lip-sync with the built-in Windows voice (free, offline).
# Writes <out>.wav and <out>.visemes.csv (start_ms,dur_ms,viseme 0-21 in SAPI numbering).
# usage: powershell -File tools/say.ps1 -Text "..." -Out voice/hello [-Voice "Microsoft David Desktop"] [-Pitch "+20%"] [-Rate "-5%"]
param([switch]$Raw,[string]$Text,[string]$Out,[string]$Voice="Microsoft David Desktop",[string]$Pitch="+20%",[string]$Rate="-5%")
Add-Type -AssemblyName System.Speech
Add-Type -ReferencedAssemblies System.Speech -TypeDefinition @"
using System; using System.Collections.Generic; using System.IO; using System.Speech.Synthesis; using System.Speech.AudioFormat;
public static class DockySay {
  public static int Run(string ssml, string voice, string wav, string csv){
    var rows = new List<string>();
    using (var s = new SpeechSynthesizer()){
      s.SelectVoice(voice);
      s.SetOutputToWaveFile(wav);
      s.VisemeReached += (o,e) => rows.Add(string.Format("{0},{1},{2}", (int)e.AudioPosition.TotalMilliseconds, (int)e.Duration.TotalMilliseconds, e.Viseme));
      s.SpeakSsml(ssml);
    }
    File.WriteAllLines(csv, new[]{"start_ms,dur_ms,viseme"}); File.AppendAllLines(csv, rows);
    return rows.Count;
  }
}
"@
$esc= if($Raw){$Text}else{[System.Security.SecurityElement]::Escape($Text)}   # -Raw: Text may hold SSML tags such as <break time="200ms"/>
$ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><prosody pitch='$Pitch' rate='$Rate'>$esc</prosody></speak>"
$base=(Resolve-Path (Split-Path $Out)).Path + "\" + (Split-Path $Out -Leaf)
$n=[DockySay]::Run($ssml,$Voice,"$base.wav","$base.visemes.csv")
"wrote $Out.wav and $Out.visemes.csv ($n visemes)"
