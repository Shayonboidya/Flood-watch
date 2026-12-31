import { districts, districtsFull } from "./locations";

function validate() {
  const errors: string[] = [];

  // 1. Verify 64 districts
  if (districts.length !== 64) {
    errors.push(`Expected 64 districts, but found ${districts.length}`);
  }

  const seenDistricts = new Set<string>();
  let totalUpazilaRecords = 0;

  districts.forEach((d) => {
    // 2. Validate district consistency
    if (!d.name || d.name.trim() === "") {
      errors.push(`Found district with empty name`);
    }
    if (seenDistricts.has(d.name)) {
      errors.push(`Duplicate district found: ${d.name}`);
    }
    seenDistricts.add(d.name);

    if (!d.upazilas || d.upazilas.length === 0) {
      errors.push(`District ${d.name} has no upazilas`);
    }
    totalUpazilaRecords += d.upazilas.length;

    // 3. Validate internal consistency
    const seenUpazilas = new Set<string>();
    d.upazilas.forEach((u) => {
      if (!u || u.trim() === "" || u.includes("placeholder")) {
        errors.push(`District ${d.name} has invalid upazila: ${u}`);
      }
      if (seenUpazilas.has(u)) {
        errors.push(`Duplicate upazila ${u} in district ${d.name}`);
      }
      seenUpazilas.add(u);
    });
  });

  // 4. Validate completeness
  // Official counts: 502 entries, 491 distinct base names.
  const OFFICIAL_TOTAL_ENTRIES = 502;
  const OFFICIAL_DISTINCT_BASE = 491;

  console.log(`Validation Summary:`);
  console.log(`- Official source entries: ${OFFICIAL_TOTAL_ENTRIES}`);
  console.log(`- Official distinct base names: ${OFFICIAL_DISTINCT_BASE}`);
  console.log(`- Dataset total upazila records: ${totalUpazilaRecords}`);

  if (totalUpazilaRecords < OFFICIAL_DISTINCT_BASE) {
      errors.push(`Dataset is likely incomplete: ${totalUpazilaRecords} records < ${OFFICIAL_DISTINCT_BASE} official distinct names`);
  }

  if (errors.length > 0) {
    console.error("Validation failed:", errors);
    process.exit(1);
  } else {
    console.log("Validation passed");
  }
}

validate();
