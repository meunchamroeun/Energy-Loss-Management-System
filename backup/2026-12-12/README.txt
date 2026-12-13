Backup before updating the Generation data to match Doc/Study Requirements/នាយកដ្ឋានផលិតកម្ម (2026-12-12).

Files here = the versions before the update:
  data-gen-meter.js     sample meters (OMMD sample devices 46100231…, 218840015…, 33010101…, ME1–ME5 25120101…)
  gen-report-forms.js   meter register with sample rows from section 12 on; Tab 1 EDC gross/import estimated (÷0.984, random import)
  data-gen-report.js    Atapeu 1 / Nam Phak plans (swapped against the paper); no September month plans
  gen-grid.js           plant detail without the meter table / formula

  index.html            original script list (from local HEAD)
  reports.js            original register notice (from local HEAD)

Restore the local prototype
1. Close the app tabs. Save a separate copy of current files and browser data first.
2. Compare later edits before copying. Restore index.html to the project root,
   reports.js to js/screens/, gen-grid.js to js/components/ and the three
   remaining JS files to js/services/. The old index does not load the new
   js/services/data-gen-meter-doc.js, so that file can stay in place.
3. Browser data is separate. Use the same browser profile and origin
   (for example http://127.0.0.1:5500). Before reloading the old app,
   inspect localStorage in DevTools. Export elms_genmeter_list and
   elms_genmeter_backup_20261212 first. If the backup contains the expected
   old list, copy its full JSON value into elms_genmeter_list. If the backup
   is absent, do not overwrite the current list. A new profile may have
   had no previous list. Keep the backup key.
4. After restoring an old list, remove only elms_genmeter_doc_20261212
   so a future upgrade can run. Reload the old app and check the meters.
   Do not clear site data. These instructions apply to local preview only.
