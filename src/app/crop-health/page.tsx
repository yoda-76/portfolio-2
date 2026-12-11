import type { Metadata } from "next";
import CropDashboard from "@/components/crop/CropDashboard";
import { H2, Section, SectionLabel } from "@/components/ui";

export const metadata: Metadata = {
  title: "Crop health signal",
  description:
    "Does satellite crop health (NDVI) predict wheat mandi prices in Madhya Pradesh? An honest backtest with an interactive dashboard of precomputed results.",
  alternates: { canonical: "/crop-health" },
};

function P({ children }: { children: React.ReactNode }) {
  return <p className="mb-4 max-w-[760px]">{children}</p>;
}
function H3({ children }: { children: React.ReactNode }) {
  return <h3 className="mb-3 mt-10 font-display text-xl font-medium text-fg">{children}</h3>;
}
function Steps({ items }: { items: [string, React.ReactNode][] }) {
  return (
    <ol className="grid gap-px border border-line bg-line">
      {items.map(([t, d], i) => (
        <li key={t} className="grid gap-1 bg-bg p-5 sm:grid-cols-[48px_200px_1fr] sm:gap-4">
          <span className="font-mono text-xs text-red">{String(i + 1).padStart(2, "0")}</span>
          <span className="font-medium text-fg">{t}</span>
          <span className="text-[15px]">{d}</span>
        </li>
      ))}
    </ol>
  );
}

const sources: [string, string, string, string][] = [
  ["Sentinel-2 L2A", "Multispectral satellite images (red and near-infrared bands, scene classification)", "Copernicus Data Space Statistical API", "Every ~5 days, 10 m pixels (aggregated at ~40 m)"],
  ["Agmarknet prices", "Daily min, max and modal wheat price per district", "CEDA Ashoka University mirror of DMI Agmarknet data", "2019-01 to 2025-10, ~260–360 days a year"],
  ["District boundaries", "Polygons for Indore and Ujjain", "GADM-derived Census 2011 districts", "Static"],
];

export default function CropHealthPage() {
  return (
    <>
      <Section className="pb-12">
        <SectionLabel n="00">Research project</SectionLabel>
        <H2>Can satellites see wheat prices coming?</H2>
        <P>
          A research pipeline that tests one question: does a change in crop health seen from space, measured as NDVI over the
          past few weeks, predict which way the wheat price in local markets (mandis) moves over the next month? The study
          covers Indore and Ujjain districts in Madhya Pradesh, 2019 to 2025.
        </P>
        <div className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-3">
          {[
            ["Answer", "No reliable signal", "The pre-set model does not beat a simple baseline with confidence."],
            ["Data", "7 rabi seasons", "814 satellite dates and ~4,500 daily prices, 2 districts."],
            ["Method", "Walk-forward backtest", "Strict time order, no look-ahead, costs and confidence intervals."],
          ].map(([k, v, s]) => (
            <div key={k} className="bg-bg p-6">
              <div className="font-mono text-[11px] uppercase tracking-wider text-dim">{k}</div>
              <div className="mt-2 font-display text-2xl font-semibold text-fg">{v}</div>
              <div className="mt-1 text-sm">{s}</div>
            </div>
          ))}
        </div>
      </Section>

      <Section id="dashboard" className="py-12">
        <SectionLabel n="01">Dashboard</SectionLabel>
        <H2>Try different settings.</H2>
        <P>
          Every combination below was backtested offline, and the page only shows the stored results, so nothing heavy runs in
          your browser. The pre-set default was fixed before looking at test results; treat other settings as exploration.
        </P>
        <div className="mt-8">
          <CropDashboard />
        </div>
      </Section>

      <Section id="data" className="py-12">
        <SectionLabel n="02">Where the data comes from</SectionLabel>
        <H2>Three free, public sources.</H2>
        <div className="mt-6 overflow-x-auto border border-line">
          <table className="w-full min-w-[640px] text-left text-[14px]">
            <thead className="bg-surface font-mono text-[11px] uppercase tracking-wider text-dim">
              <tr>{["Source", "What", "How we get it", "Coverage"].map((h) => <th key={h} className="p-4 font-normal">{h}</th>)}</tr>
            </thead>
            <tbody>
              {sources.map((r) => (
                <tr key={r[0]} className="border-t border-line">
                  {r.map((c, i) => <td key={i} className={`p-4 align-top ${i === 0 ? "font-medium text-fg" : ""}`}>{c}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <H3>Why wheat, and why Madhya Pradesh</H3>
        <P>
          Wheat grows in winter (the rabi season, November to April), when skies over central India are mostly clear, so the
          satellite sees the crop. Rice and cotton grow under monsoon cloud, and sugarcane is sold at a government-set price. In
          Punjab and Haryana most wheat is bought by the government at the minimum support price (MSP), which pins the market
          price. Madhya Pradesh has more private trade: in our data the 4-week price move has a spread of about 4%, and only a
          third to a half of harvest weeks sit within 3% of MSP.
        </P>
        <H3>What NDVI is</H3>
        <P>
          Healthy leaves absorb red light and reflect near-infrared light. NDVI = (NIR − Red) / (NIR + Red) turns that into a
          number from about 0 (bare soil) to 0.8+ (dense green crop). In these districts it climbs from November, peaks around
          January, and falls as wheat ripens and is harvested in March and April.
        </P>
      </Section>

      <Section id="processing" className="py-12">
        <SectionLabel n="03">How it is processed</SectionLabel>
        <H2>From pixels to a weekly table.</H2>
        <div className="mt-6">
          <Steps
            items={[
              ["Fetch statistics, not images", "Instead of downloading ~1 GB image tiles, the pipeline asks the Copernicus Statistical API for the mean NDVI over each district polygon for each satellite pass. Responses are cached with a checksum, so reruns are free."],
              ["Mask clouds", "Each pixel carries a scene class. Cloud, cloud shadow, cirrus, snow, water and no-data pixels are dropped. A date is discarded if too many pixels are invalid (the 'max cloudy pixels' setting)."],
              ["Respect publication delays", "A satellite image is usable ~3 days after it is taken and a price ~2 days after the market day. Every value is stamped with the date it became available, not the date it was measured."],
              ["Align to weeks", "Everything is put on a Friday-ending weekly grid. Each week takes the latest value already available. Gaps are filled forward for at most 3 weeks, never interpolated from future points."],
              ["Build features", "NDVI level, NDVI change over the chosen window, and the price change over the last 1 and 4 weeks."],
              ["Define the target", "Did the average price over the next N weeks rise or fall versus this week? Moves smaller than ±0.5% count as flat and are not scored. Only January to May weeks, the growing and harvest period, are predicted."],
            ]}
          />
        </div>
      </Section>

      <Section id="testing" className="py-12">
        <SectionLabel n="04">How it is tested</SectionLabel>
        <H2>Built to avoid fooling ourselves.</H2>
        <Steps
          items={[
            ["Walk forward by season", "For each season, the model trains only on earlier seasons and predicts that season. A gap the length of the horizon separates training labels from the test period, so no future price leaks in."],
            ["Beat a baseline", "The baseline simply assumes next month moves the same way as last month. The NDVI model only counts if it does better."],
            ["Tune on early seasons only", "Model settings are chosen on the first 60% of seasons. The last seasons are the test and are never used for any choice."],
            ["Honest uncertainty", "Weekly predictions overlap, so they are not independent. Confidence intervals use a block bootstrap. On random data the test flags a fake signal about 5% of the time, as it should."],
            ["Costs", "Mandi prices cannot be traded directly, so the return is a hypothetical score: hold when the model says 'up', after 1% or 3% round-trip costs for market fees, commission and storage."],
            ["Look-ahead tests", "Automated tests change future data and check that past features and predictions stay identical."],
          ]}
        />
      </Section>

      <Section id="use" className="py-12">
        <SectionLabel n="05">Why it is useful</SectionLabel>
        <H2>Who can use this, and how.</H2>
        <div className="grid gap-px border border-line bg-line md:grid-cols-2">
          {[
            ["Analysts and researchers", "A ready template for testing alternative data against Indian commodity prices, with the look-ahead traps already handled. The negative result is itself evidence: regional NDVI alone does not move mandi wheat prices in a way a simple model can use."],
            ["Agri-businesses and FPOs", "The NDVI series is a free, near-real-time view of crop condition by district, useful for monitoring stress or delayed sowing even when it does not predict price."],
            ["Policy watchers", "The partial MSP pinning visible in the data shows how procurement shapes local prices, and where price signals stay muted."],
            ["Anyone curious", "Change the settings above to see how fragile results are: a few combinations look good, which is exactly what chance produces when many are tried."],
          ].map(([t, d]) => (
            <div key={t} className="bg-bg p-6">
              <div className="mb-2 font-medium text-fg">{t}</div>
              <p className="text-[15px]">{d}</p>
            </div>
          ))}
        </div>
        <H3>Limitations</H3>
        <ul className="max-w-[760px] list-disc space-y-2 pl-5">
          <li>Only about 7 seasons: roughly 25–35 independent observations per test, so only a strong effect could show up.</li>
          <li>NDVI is averaged over all land in each district, not only wheat fields; a cropland mask is a planned improvement.</li>
          <li>Prices are district averages across mandis and are partly held near MSP at harvest.</li>
          <li>Returns are illustrative. This is research, not trading advice.</li>
        </ul>
        <p className="mt-8 font-mono text-xs text-dim">
          Data: Copernicus Sentinel data (modified), processed via Copernicus Data Space Ecosystem. Price data: Agmarknet, DMI,
          Ministry of Agriculture and Farmers Welfare, via CEDA Ashoka University. Boundaries: GADM.
        </p>
      </Section>
    </>
  );
}
