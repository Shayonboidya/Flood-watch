import Link from "next/link";
import { Waves, Thermometer, Droplets, CloudRain, Cpu, BellRing } from "lucide-react";
const features = [[Waves, "Water-level monitoring"], [Thermometer, "Temperature"], [Droplets, "Humidity"], [CloudRain, "Rain sensing"], [Cpu, "ESP32 device status"], [BellRing, "Location-based notifications (planned)"]] as const;
const steps = ["Sensors collect data", "ESP32 processes readings", "Data is sent to the server", "Dashboard displays readings", "Alert engine checks thresholds", "Eligible users are notified"];
export default function Home() {
  return (
    <div>
      <nav className="mx-auto flex max-w-6xl items-center gap-5 p-4 text-sm">
        <span className="flex items-center gap-2 font-semibold"><Waves className="text-primary" />FloodWatch</span>
        <a href="#about" className="ml-auto text-muted">About</a><a href="#features" className="text-muted">Features</a><a href="#how" className="text-muted">How it works</a>
        <Link href="/login">Login</Link><Link href="/register" className="rounded-lg bg-primary px-3 py-1.5 font-medium text-bg">Get Started</Link>
      </nav>
      <section className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h1 className="text-4xl font-bold md:text-6xl">Smart Coastal Flood Monitoring and <span className="text-primary">Early Warning</span></h1>
        <p className="mx-auto mt-5 max-w-2xl text-muted">An ESP32-based IoT prototype that tracks water level, temperature, humidity and rain, and shows risk levels on a live dashboard.</p>
        <div className="mt-8 flex justify-center gap-3"><Link href="/login" className="rounded-lg bg-primary px-5 py-2.5 font-medium text-bg">View Dashboard</Link><a href="#about" className="rounded-lg border border-line px-5 py-2.5">Learn More</a></div>
      </section>
      <section id="about" className="mx-auto max-w-4xl px-4 py-10"><h2 className="text-2xl font-semibold">About</h2><p className="mt-3 text-muted">An ultrasonic sensor, a DHT22 and a rain sensor feed an ESP32, which uploads readings over Wi-Fi to this web app. This is an educational project, not an official flood forecast or government warning.</p></section>
      <section id="features" className="mx-auto grid max-w-6xl gap-4 px-4 py-10 sm:grid-cols-2 lg:grid-cols-3">{features.map(([I, t]) => <div key={t} className="rounded-2xl border border-line bg-card p-5"><I className="text-primary" /><p className="mt-3 font-medium">{t}</p></div>)}</section>
      <section id="how" className="mx-auto max-w-4xl px-4 py-10"><h2 className="text-2xl font-semibold">How it works</h2><ol className="mt-4 space-y-2">{steps.map((s, i) => <li key={s} className="rounded-lg border border-line bg-card px-4 py-2.5"><span className="mr-3 text-primary">{i + 1}</span>{s}</li>)}</ol></section>
      <section className="mx-auto max-w-4xl px-4 py-10"><h2 className="text-2xl font-semibold">Risk levels</h2><div className="mt-4 grid gap-3 sm:grid-cols-3"><p className="rounded-xl border border-ok/40 bg-ok/10 p-4 text-ok">Normal</p><p className="rounded-xl border border-warn/40 bg-warn/10 p-4 text-warn">Warning</p><p className="rounded-xl border border-danger/40 bg-danger/10 p-4 text-danger">Danger</p></div></section>
      <footer className="border-t border-line p-6 text-center text-xs text-muted">Educational prototype. Contact: placeholder. Privacy Policy and Terms of Service: placeholders.</footer>
    </div>
  );
}
