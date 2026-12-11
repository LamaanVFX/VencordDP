"""Apply the read-only rail diagnostic to a pinned Sunbird checkout."""
from pathlib import Path
import shutil
import sys

root = Path(sys.argv[1])
main = root / "crates/sigscan/src/main.rs"
src = main.read_text(encoding="utf-8")
anchor = '      Some("check") => {'
assert src.count(anchor) == 1, "Unexpected upstream CLI layout"
assert "mod rail_plan;" not in src, "Already prepared"
src = src.replace(anchor, '''      Some("rail-plan") => {
         let ix = Index::new(image, isa_of(image, parsed.machine()));
         rail_plan::report(&ix, base);
         Ok(())
      },
''' + anchor)
src += "\nmod rail_plan;\n"
main.write_text(src, encoding="utf-8")
shutil.copyfile(Path(__file__).with_name("rail_plan.rs"), main.with_name("rail_plan.rs"))
