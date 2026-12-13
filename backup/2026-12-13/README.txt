ELMS local generation update • 13 December 2026

before-alignment.tar.gz contains index.html and js/ as they were before this
pass, including the previous local changes. The 12 December backup is separate.
To recover files, unpack the archive into an empty directory outside the live
site. Compare it with your current files and copy back only the changes you
want to undo. Keep a copy of the current state first.

Local browser data is separate from the archive. At the same origin and in
the same browser profile, the first upgrade that changes an existing meter
list saves the prior JSON in elms_genmeter_backup_20261213. The older
elms_genmeter_backup_20261212 belongs to the original sample migration.
An upgrade retiring default examples saves the old formula library and
assignments in elms_genfx_backup_20261213. New profiles may have no backups.

To roll back, stop the local server and export current localStorage entries
before changing anything. With the previous files restored and the app closed
in other tabs, copy the validated meter snapshot to elms_genmeter_list.
Restore the formula snapshot's saved and links fields as JSON to elms_genfx_lib
and elms_genfx_use respectively. Null means that key was absent. Only for a
restored snapshot remove its corresponding elms_genmeter_aligned_20261213
or elms_genfx_aligned_20261213 flag. Do not clear site data or delete backups.
Restart local preview and check custom records and mappings.

Source differences
• Meter summary pages 1–2 list 20 SNTJ units as Landis & Gyr. Section 31
  lists EDMI. The live list uses the detail rows. C6 F3 uses 99811149 twice
  on page 3, with different roles. K Cement is register-only.
• The default annual plans follow Tab 1. Tab 2 prints the reverse allocation
  for Atapeu 1 and Nam Phak Hybrid. Explicit plan changes take precedence.
• The displayed September plant values sum to 1,835,653,925.82 kWh.
  The report prints 1,835,653,925.81 kWh. Full original sheets use the
  printed subtotal. Operational screens and changed subsets sum the rows.
• HPLSS2 terms follow the 13 October 2021 minutes. Meter-to-line allocation
  and billing need field confirmation. Meter setup defaults for register,
  multiplier, precision and entry method are prototype configuration.
