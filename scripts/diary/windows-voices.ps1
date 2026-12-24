# Speaks a list of lines with the voices installed on this Windows computer, offline.
# Called by guide-voice.mjs: powershell -File windows-voices.ps1 <jobs.json>
# jobs.json: [{ voice, lang, pitch, rate, text, out }]
param([string]$Jobs)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
[void][Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media.SpeechSynthesis, ContentType = WindowsRuntime]
[void][Windows.Storage.Streams.DataReader, Windows.Storage.Streams, ContentType = WindowsRuntime]
$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
function Wait-Op($op, $type) { $t = $asTask.MakeGenericMethod($type).Invoke($null, @($op)); $t.Wait(); $t.Result }
$synth = New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$voices = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices
$list = Get-Content -Raw -Encoding UTF8 $Jobs | ConvertFrom-Json
foreach ($j in $list) {
  $v = $voices | Where-Object { $_.DisplayName -eq $j.voice } | Select-Object -First 1
  if ($null -eq $v) { throw "No voice named $($j.voice) on this computer" }
  $synth.Voice = $v
  $text = [System.Security.SecurityElement]::Escape($j.text)
  $ssml = "<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='$($j.lang)'><prosody pitch='$($j.pitch)' rate='$($j.rate)'>$text</prosody></speak>"
  $stream = Wait-Op ($synth.SynthesizeSsmlToStreamAsync($ssml)) ([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])
  $reader = New-Object Windows.Storage.Streams.DataReader($stream.GetInputStreamAt(0))
  [void](Wait-Op ($reader.LoadAsync([uint32]$stream.Size)) ([uint32]))
  $bytes = New-Object byte[] $stream.Size
  $reader.ReadBytes($bytes)
  [IO.File]::WriteAllBytes($j.out, $bytes)
}
