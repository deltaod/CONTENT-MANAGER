' Restarts the DealDock Telegram bot: stops the running copy, then starts it again hidden.
' Used by the "restart the bot" request (Task Scheduler runs it once). Safe to run by hand too.
' Optional first argument: seconds to wait before restarting (lets a chat reply go out first).
If WScript.Arguments.Count > 0 Then WScript.Sleep CLng(WScript.Arguments(0)) * 1000
Set wmi = GetObject("winmgmts:\\.\root\cimv2")
For Each p In wmi.ExecQuery("SELECT * FROM Win32_Process WHERE Name LIKE 'python%'")
  If Not IsNull(p.CommandLine) Then
    If InStr(1, p.CommandLine, "telegram_bot.py", 1) > 0 Then p.Terminate()
  End If
Next
WScript.Sleep 5000
Set sh = CreateObject("WScript.Shell")
startup = sh.ExpandEnvironmentStrings("%APPDATA%") & "\Microsoft\Windows\Start Menu\Programs\Startup\DealDock Telegram Bot.vbs"
sh.Run "wscript.exe """ & startup & """", 0, False
