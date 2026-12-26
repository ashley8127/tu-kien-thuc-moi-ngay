; Daily Knowledge Windows installer (NSIS, per-user, unsigned).
; Built with the Linux makensis from the electron-builder
; win-unpacked output, because electron-builder's own NSIS target
; needs Wine on Linux. One-click style per-user install, shortcuts; in-app
; update runs it as: DailyKnowledge-<v>-win-x64.exe /S --updated --force-run
; User data (%APPDATA%\Daily Knowledge (streak/learned/saved/language)) is never touched, uninstall
; included.
!ifndef VERSION
  !define VERSION "0.2.1"
!endif
!ifndef APPDIR
  !define APPDIR "..\dist\win-unpacked"
!endif
!ifndef OUTFILE
  !define OUTFILE "..\dist\DailyKnowledge-${VERSION}-win-x64.exe"
!endif

Unicode True
Name "Daily Knowledge"
OutFile "${OUTFILE}"
InstallDir "$LOCALAPPDATA\Programs\Daily Knowledge"
RequestExecutionLevel user
SetCompressor /SOLID lzma
VIProductVersion "${VERSION}.0"
VIAddVersionKey "ProductName" "Daily Knowledge"
VIAddVersionKey "FileDescription" "Daily Knowledge installer"
VIAddVersionKey "FileVersion" "${VERSION}"
VIAddVersionKey "ProductVersion" "${VERSION}"

!include "MUI2.nsh"
!include "FileFunc.nsh"
!define MUI_ICON "..\dist\icon.ico"
!define MUI_UNICON "..\dist\icon.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Daily Knowledge.exe"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

Var ForceRun

Function .onInit
  StrCpy $ForceRun "0"
  ${GetParameters} $R0
  ${GetOptions} $R0 "--force-run" $R1
  IfErrors +2
    StrCpy $ForceRun "1"
  ClearErrors
FunctionEnd

Section "Daily Knowledge" SecMain
  SetOutPath "$INSTDIR"
  File /r "${APPDIR}\*.*"
  WriteUninstaller "$INSTDIR\Uninstall Daily Knowledge.exe"
  CreateShortcut "$DESKTOP\Daily Knowledge.lnk" "$INSTDIR\Daily Knowledge.exe" "" "$INSTDIR\Daily Knowledge.exe" 0
  CreateDirectory "$SMPROGRAMS\Daily Knowledge"
  CreateShortcut "$SMPROGRAMS\Daily Knowledge\Daily Knowledge.lnk" "$INSTDIR\Daily Knowledge.exe" "" "$INSTDIR\Daily Knowledge.exe" 0
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Daily Knowledge" \
    "DisplayName" "Daily Knowledge"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Daily Knowledge" \
    "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Daily Knowledge" \
    "Publisher" "ashley8127"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Daily Knowledge" \
    "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Daily Knowledge" \
    "UninstallString" '"$INSTDIR\Uninstall Daily Knowledge.exe"'
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Daily Knowledge" \
    "NoModify" 1
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Daily Knowledge" \
    "NoRepair" 1
  ; In-app update: silent install, then relaunch when asked.
  IfSilent 0 done
    StrCmp $ForceRun "1" 0 done
      Exec '"$INSTDIR\Daily Knowledge.exe"'
  done:
SectionEnd

Section "Uninstall"
  Delete "$DESKTOP\Daily Knowledge.lnk"
  Delete "$SMPROGRAMS\Daily Knowledge\Daily Knowledge.lnk"
  RMDir "$SMPROGRAMS\Daily Knowledge"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Daily Knowledge"
  RMDir /r "$INSTDIR"
  ; %APPDATA%\Daily Knowledge (streak/learned/saved/language) is deliberately kept.
SectionEnd
