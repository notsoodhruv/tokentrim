import { Calculator } from "@/components/Calculator";

export default function Home() {
  return (<main id="main">
    <header className="hero-h">
      <p className="eyebrow">TokenTrim · by Meterline</p>
      <h1>Find the cheaper model that does the same job.</h1>
      <p className="sub lead">Describe your LLM workload, get a line-by-line cost breakdown and the exact levers you&rsquo;re missing. Free, no login.</p>
    </header>
    <Calculator />
    <footer className="sub small foot">TokenTrim is a free tool from Meterline (a fictional company created for an assignment). Prices are official list prices; estimates only.</footer>
  </main>);
}
