import { districts } from "./src/lib/data/locations.js";
let totalUpazilas = 0;
districts.forEach(d => {
  console.log(`${d.name}: ${d.upazilas.length}`);
  totalUpazilas += d.upazilas.length;
});
console.log(`Total districts: ${districts.length}`);
console.log(`Total Upazilas: ${totalUpazilas}`);
