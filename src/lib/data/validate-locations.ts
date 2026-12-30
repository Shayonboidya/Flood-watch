import { districts } from "./locations";

function validate() {
  const errors: string[] = [];

  if (districts.length !== 64) {
    errors.push(`Expected 64 districts, but found ${districts.length}`);
  }

  const seenDistricts = new Set<string>();

  districts.forEach((d) => {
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

    const seenUpazilas = new Set<string>();
    d.upazilas.forEach((u) => {
      if (!u || u.trim() === "" || u.includes("the") || u.includes("placeholder")) {
        errors.push(`District ${d.name} has invalid/placeholder upazila: ${u}`);
      }
      if (seenUpazilas.has(u)) {
        errors.push(`Duplicate upazila ${u} in district ${d.name}`);
      }
      seenUpazilas.add(u);
    });
  });

  if (errors.length > 0) {
    console.error("Validation failed:", errors);
    process.exit(1);
  } else {
    console.log("Validation passed");
  }
}

validate();
