import { Arrow, Box, Browser, Bubble, Check, Cross, Dot, Figure, G, House, Label, Lock, Page, Path, Person, Phone, Server, Spinner } from "../parts";

/* Agency Website Platform */

const sites = [
  [20, 30],
  [20, 148],
  [20, 266],
  [420, 30],
  [420, 148],
  [420, 266],
] as const;

export function OneServer() {
  return (
    <Figure
      steps={3}
      label="One server in the middle runs six agency websites around it. A visitor asks for one address, and the server shows that agency's site."
    >
      {sites.map(([x, y]) => (
        <Path key={`${x}${y}`} soft d={`M280 180L${x < 280 ? x + 120 : x} ${y + 32}`} at={1} draw />
      ))}
      <Server x={238} y={125} w={84} h={110} />
      {sites.map(([x, y]) => (
        <Browser key={`${x}-${y}`} x={x} y={y} w={120} h={64} lines={1} />
      ))}
      <Person x={280} y={26} size={0.8} at={2} from={[0, -20]} />
      <Arrow x1={280} y1={72} x2={280} y2={116} at={2} />
      <G at={3}>
        <rect x={412} y={140} width={136} height={80} rx={12} />
        <Check x={480} y={194} />
      </G>
      <Label x={280} y={292} size={28} at={3}>
        Fifty sites, one server
      </Label>
    </Figure>
  );
}

export function Sync() {
  const rows = [30, 140, 250];
  return (
    <Figure
      steps={3}
      label="Listings travel from the CRM through a secure, locked connection to the agency websites."
    >
      <Box x={20} y={110} w={150} h={140} solid />
      <Label x={95} y={190} size={36}>
        CRM
      </Label>
      <Arrow x1={176} y1={180} x2={250} y2={180} at={1} />
      <G at={1} grow>
        <Lock x={280} y={182} size={1.3} />
      </G>
      {rows.map((y) => (
        <Arrow key={y} x1={312} y1={180} x2={384} y2={y + 40} at={2} />
      ))}
      {rows.map((y) => (
        <G key={`b${y}`}>
          <Browser x={390} y={y} w={150} h={80} lines={0} />
          <House x={430} y={y + 68} at={3} grow />
          <House x={470} y={y + 68} at={3} grow />
        </G>
      ))}
    </Figure>
  );
}

function Bot({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x - 18} y={y - 14} width={36} height={30} rx={6} style={{ fill: "var(--ground)" }} />
      <path d={`M${x} ${y - 14}V${y - 24}`} />
      <circle cx={x} cy={y - 27} r={3} />
      <circle cx={x - 7} cy={y} r={3} style={{ fill: "var(--ink)", stroke: "none" }} />
      <circle cx={x + 7} cy={y} r={3} style={{ fill: "var(--ink)", stroke: "none" }} />
    </g>
  );
}

export function Bots() {
  return (
    <Figure steps={3} label="People walk through the gate to the website. Bots stop at the gate and are blocked.">
      <Path d="M280 30V150M280 214V330" />
      <Path d="M268 150H292M268 214H292" />
      <Browser x={390} y={110} w={150} h={140} lines={3} />
      <G at={1} from={[-230, 0]}>
        <Person x={330} y={150} size={0.8} />
      </G>
      <G at={2} from={[-160, 0]}>
        <Bot x={226} y={80} />
        <Bot x={226} y={270} />
      </G>
      <G at={3} grow>
        <Cross x={226} y={80} size={1.6} />
        <Cross x={226} y={270} size={1.6} />
      </G>
      <Label x={110} y={184} size={30} at={3}>
        Blocked
      </Label>
    </Figure>
  );
}

export function Api() {
  return (
    <Figure
      steps={3}
      label="The platform shares its listings through an API with an agency's own website."
    >
      <Server x={40} y={120} w={110} h={120} />
      <Label x={95} y={290} size={30}>
        Platform
      </Label>
      <Arrow x1={162} y1={180} x2={318} y2={180} at={1} />
      <Label x={240} y={164} size={30} at={1}>
        API
      </Label>
      <Browser x={330} y={70} w={210} h={180} lines={1} />
      <House x={380} y={190} size={1.2} at={2} grow />
      <House x={435} y={190} size={1.2} at={2} grow />
      <House x={490} y={190} size={1.2} at={2} grow />
      <Label x={435} y={300} size={28} at={3}>
        The agency&rsquo;s own site
      </Label>
    </Figure>
  );
}

/* Propverse */

export function Hub() {
  const modules = [
    ["Listings", 20, 30],
    ["Leads", 390, 30],
    ["Marketing", 20, 270],
    ["Deals", 390, 270],
  ] as const;
  return (
    <Figure
      steps={4}
      pace={900}
      label="Propverse in the middle, with its listings, leads, marketing and deals modules around it."
    >
      {modules.map(([name, x, y], i) => (
        <G key={name} at={i + 1}>
          <Path soft d={`M280 180L${x + 75} ${y + 30}`} />
          <Box x={x} y={y} w={150} h={60} solid />
          <Label x={x + 75} y={y + 40} size={30}>
            {name}
          </Label>
        </G>
      ))}
      <Box x={195} y={138} w={170} h={84} solid />
      <Label x={280} y={192} size={34}>
        Propverse
      </Label>
    </Figure>
  );
}

export function WhatsApp() {
  const phones = [300, 384, 468];
  return (
    <Figure steps={3} label="One campaign sends the same WhatsApp message to many phones at once.">
      <Box x={20} y={130} w={160} h={100} solid />
      <Label x={100} y={190} size={30}>
        Campaign
      </Label>
      {phones.map((x) => (
        <Path key={x} soft d={`M184 180C240 180 250 180 ${x + 36} 180`} at={1} draw />
      ))}
      {phones.map((x) => (
        <G key={`p${x}`}>
          <Phone x={x} y={110} w={72} h={130} />
          <Bubble x={x + 8} y={136} w={56} h={30} at={2} from={[-60, 0]} />
        </G>
      ))}
      <Label x={384} y={300} size={30} at={3}>
        70 agencies use it
      </Label>
    </Figure>
  );
}

export function Portals() {
  const outs = [
    ["< >", 40],
    ["{ }", 150],
    ["| | |", 260],
  ] as const;
  return (
    <Figure
      steps={4}
      pace={1000}
      label="One listing is prepared three different ways, one for each of three international portals."
    >
      <Page x={20} y={80} w={150} h={200} lines={4} />
      <House x={95} y={170} size={1.4} />
      {outs.map(([glyph, y], i) => (
        <G key={glyph} at={i + 1}>
          <Arrow x1={180} y1={180} x2={286} y2={y + 30} />
          <Box x={296} y={y} w={110} h={60} r={8} solid />
          <Label x={351} y={y + 41} size={32}>
            {glyph}
          </Label>
          <circle cx={480} cy={y + 30} r={30} />
          <ellipse cx={480} cy={y + 30} rx={12} ry={30} />
          <path d={`M450 ${y + 30}H510`} />
          <path d={`M412 ${y + 30}H444`} />
        </G>
      ))}
      <Label x={95} y={326} size={28} at={4}>
        Three formats
      </Label>
    </Figure>
  );
}

export function Steady() {
  return (
    <Figure steps={3} label="New modules are added one by one while the line showing the platform's health stays steady.">
      <Path d="M20 280H160L178 240L196 318L214 262L226 280H540" draw />
      {[0, 1, 2].map((i) => (
        <G key={i} at={i + 1} from={[0, -60]}>
          <Box x={250 + i * 100} y={160 - i * 0} w={84} h={70} r={8} solid />
          <Path soft d={`M${266 + i * 100} 186H${318 + i * 100}M${266 + i * 100} 206H${300 + i * 100}`} />
        </G>
      ))}
      <Label x={350} y={120} size={30} at={3}>
        New modules
      </Label>
      <Dot x={540} y={280} r={6} />
    </Figure>
  );
}

/* Enterprise Service Management Suite */

export function Five() {
  const apps = ["Service", "Admin", "Expense", "Statements", "Inventory"];
  return (
    <Figure
      steps={2}
      label="Five connected applications: Service Management, Admin, Expense, Statements and Inventory. Service Management is the one built end to end."
    >
      {apps.map((name, i) => {
        const a = (i / apps.length) * Math.PI * 2 - Math.PI / 2;
        const x = 280 + Math.cos(a) * 190;
        const y = 180 + Math.sin(a) * 125;
        return (
          <G key={name}>
            <Path soft d={`M280 180L${x} ${y}`} at={1} draw />
            <Box x={x - 72} y={y - 26} w={144} h={52} r={10} solid />
            <Label x={x} y={y + 10} size={28}>
              {name}
            </Label>
          </G>
        );
      })}
      <Dot x={280} y={180} r={8} />
      <G at={2} grow>
        <rect x={198} y={17} width={164} height={74} rx={14} />
      </G>
      <Label x={370} y={64} size={30} anchor="start" at={2}>
        Built end to end
      </Label>
    </Figure>
  );
}

export function Request() {
  return (
    <Figure
      steps={4}
      pace={1100}
      label="A service request becomes a job, an engineer is assigned, and the job is done, all tracked against the SLA clock."
    >
      <G>
        <circle cx={280} cy={52} r={30} style={{ fill: "var(--ground)" }} />
        <Spinner x={280} y={52} r={30}>
          <path d="M280 52V30" />
        </Spinner>
      </G>
      <Label x={330} y={62} size={30} anchor="start">
        SLA
      </Label>
      <Path soft dashed d="M40 120H520" />
      <Page x={20} y={150} w={100} h={130} lines={4} at={1} />
      <Label x={70} y={320} size={28} at={1}>
        Request
      </Label>
      <Arrow x1={130} y1={215} x2={164} y2={215} at={2} />
      <G at={2}>
        <Box x={174} y={170} w={100} h={90} />
        <Label x={224} y={226} size={30}>
          Job
        </Label>
      </G>
      <Arrow x1={284} y1={215} x2={318} y2={215} at={3} />
      <G at={3}>
        <Person x={370} y={180} size={1.1} />
        <Label x={370} y={320} size={28}>
          Engineer
        </Label>
      </G>
      <G at={4} grow>
        <circle cx={480} cy={215} r={38} />
        <Check x={480} y={215} size={1.3} />
      </G>
      <Label x={480} y={320} size={28} at={4}>
        Done
      </Label>
    </Figure>
  );
}

export function Regions() {
  const pins = [
    [190, 120, 2],
    [330, 160, 6],
    [260, 250, 10],
  ] as const;
  return (
    <Figure steps={3} label="A globe with three teams in different regions, each in its own time and language.">
      <circle cx={280} cy={180} r={140} />
      <ellipse cx={280} cy={180} rx={60} ry={140} className={undefined} style={{ stroke: "#6e6e6a" }} />
      <path d="M140 180H420M160 110H400M160 250H400" style={{ stroke: "#6e6e6a" }} />
      {pins.map(([x, y, hour], i) => (
        <G key={`${x}`} at={i + 1} grow>
          <path
            d={`M${x} ${y}C${x - 22} ${y - 26} ${x - 16} ${y - 52} ${x} ${y - 52}C${x + 16} ${y - 52} ${x + 22} ${y - 26} ${x} ${y}Z`}
            style={{ fill: "var(--ground)" }}
          />
          <circle cx={x} cy={y - 34} r={6} />
          <Bubble x={x + 22} y={y - 70} w={64} h={36} lines={0} />
          <text x={x + 54} y={y - 43} fontSize={28} textAnchor="middle" style={{ fill: "var(--ink)", stroke: "none", fontFamily: "var(--display)" }}>
            {["Aa", "Bb", "Cc"][i]}
          </text>
          <title>{`Team ${i + 1}, ${hour} o'clock`}</title>
        </G>
      ))}
    </Figure>
  );
}

export function Sap() {
  return (
    <Figure steps={3} label="Client records move from SAP into the platform, so both hold the same records.">
      <Box x={20} y={120} w={150} h={120} solid />
      <Label x={95} y={194} size={40}>
        SAP
      </Label>
      <Box x={390} y={120} w={150} h={120} solid />
      <Label x={465} y={190} size={32}>
        Platform
      </Label>
      <Path soft dashed d="M178 180H382" />
      <Page x={196} y={140} w={56} h={76} lines={2} at={1} from={[-80, 0]} off={2} />
      <Page x={312} y={140} w={56} h={76} lines={2} at={2} from={[-80, 0]} />
      <G at={3} grow>
        <Check x={465} y={286} size={1.3} />
      </G>
      <Label x={280} y={300} size={28} at={3}>
        In step
      </Label>
    </Figure>
  );
}

/* Shopify Catalog Automation */

function Store({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x} y={y + 14} width={90} height={42} rx={4} style={{ fill: "var(--ground)" }} />
      <path d={`M${x - 4} ${y + 14}L${x + 6} ${y}H${x + 84}L${x + 94} ${y + 14}`} />
      <path d={`M${x + 36} ${y + 56}V${y + 34}H${x + 54}V${y + 56}`} />
    </g>
  );
}

export function Files() {
  const stores = [10, 78, 146, 214, 282];
  return (
    <Figure
      steps={3}
      label="The client's stock and price files feed the sync platform, which updates five Shopify stores."
    >
      <Page x={20} y={40} w={110} h={130} lines={3} />
      <Label x={75} y={200} size={28}>
        Stock
      </Label>
      <Page x={20} y={220} w={110} h={110} lines={2} />
      <Label x={150} y={300} size={28} anchor="start">
        Prices
      </Label>
      <Arrow x1={138} y1={110} x2={208} y2={170} at={1} />
      <Arrow x1={138} y1={270} x2={208} y2={196} at={1} />
      <Box x={214} y={140} w={130} h={80} solid />
      <Label x={279} y={191} size={32}>
        Sync
      </Label>
      {stores.map((y) => (
        <Path key={y} soft d={`M350 180C400 180 400 ${y + 35} 440 ${y + 35}`} at={2} draw />
      ))}
      {stores.map((y) => (
        <G key={`s${y}`}>
          <Store x={446} y={y} />
          <Dot x={536} y={y + 22} r={6} at={3} grow />
        </G>
      ))}
    </Figure>
  );
}

export function Queue() {
  const lanes = [90, 180, 270];
  return (
    <Figure
      steps={4}
      label="Changes wait in a queue, then travel to Shopify in three lanes at once. One fails, and error handling catches it."
    >
      {[0, 1, 2, 3].map((i) => (
        <Box key={i} x={20 + i * 34} y={164} w={26} h={32} r={4} at={1} from={[-40, 0]} solid />
      ))}
      <Path soft d="M160 180C190 180 190 90 220 90M160 180H220M160 180C190 180 190 270 220 270" />
      {lanes.map((y) => (
        <Path key={y} soft dashed d={`M220 ${y}H420`} />
      ))}
      {lanes.map((y, i) => (
        <Box key={`i${y}`} x={330} y={y - 16} w={26} h={32} r={4} solid at={2} from={[-110, 0]} off={i === 1 ? 3 : undefined} />
      ))}
      <G at={3}>
        <Box x={260} y={164} w={26} h={32} r={4} solid />
        <Cross x={273} y={136} size={0.8} />
      </G>
      <G at={4} grow>
        <circle cx={273} cy={242} r={22} />
        <Check x={273} y={242} size={0.9} />
      </G>
      <Label x={273} y={300} size={28} at={4}>
        Caught
      </Label>
      <Box x={430} y={120} w={110} h={120} solid />
      <Label x={485} y={190} size={30}>
        Shopify
      </Label>
    </Figure>
  );
}

export function Limit() {
  const needle = (t: number) => {
    const a = Math.PI + t * Math.PI;
    return `M280 260L${280 + Math.cos(a) * 120} ${260 + Math.sin(a) * 120}`;
  };
  const limitA = Math.PI + 0.85 * Math.PI;
  return (
    <Figure steps={3} label="A gauge of requests per second. The needle rises as work arrives but always stays below Shopify's limit.">
      <Path d="M120 260A160 160 0 0 1 440 260" />
      <Path dashed d={`M${280 + Math.cos(limitA) * 160} ${260 + Math.sin(limitA) * 160}A160 160 0 0 1 440 260`} />
      <Path
        d={`M${280 + Math.cos(limitA) * 140} ${260 + Math.sin(limitA) * 140}L${280 + Math.cos(limitA) * 184} ${260 + Math.sin(limitA) * 184}`}
      />
      <Label x={486} y={140} size={30}>
        Limit
      </Label>
      <Path d={needle(0.2)} at={0} off={1} />
      <Path d={needle(0.5)} at={1} off={2} />
      <Path d={needle(0.78)} at={2} />
      <Dot x={280} y={260} r={9} />
      <Label x={280} y={320} size={28} at={3}>
        Always under it
      </Label>
    </Figure>
  );
}

/* Internal ERP */

export function One() {
  return (
    <Figure steps={2} label="The company's building stands on one platform that runs the whole business.">
      <path d="M180 40H380V230H180Z" style={{ fill: "var(--ground)" }} />
      <path
        d="M210 70H250V110H210ZM310 70H350V110H310ZM210 140H250V180H210ZM310 140H350V180H310ZM260 230V190H300V230"
        style={{ stroke: "#6e6e6a" }}
      />
      <G at={1} from={[0, 40]}>
        <Box x={120} y={250} w={320} h={70} solid />
        <Label x={280} y={296} size={32}>
          One platform
        </Label>
      </G>
      <Label x={280} y={30} size={28} note at={2}>
        The company runs on it
      </Label>
    </Figure>
  );
}

export function Departments() {
  const left = ["Sales", "Projects", "Invoicing"];
  const right = ["Payroll", "Assets", "HR"];
  return (
    <Figure
      steps={2}
      label="Sales, projects and invoicing on one side, payroll, assets and HR on the other, all joined to one system in the middle."
    >
      <Box x={210} y={140} w={140} h={80} solid />
      <Label x={280} y={190} size={34}>
        ERP
      </Label>
      {left.map((name, i) => (
        <G key={name} at={1} from={[-30, 0]}>
          <Path soft d={`M160 ${70 + i * 110}C190 ${70 + i * 110} 180 180 206 180`} />
          <Box x={20} y={44 + i * 110} w={140} h={52} r={8} solid />
          <Label x={90} y={80 + i * 110} size={28}>
            {name}
          </Label>
        </G>
      ))}
      {right.map((name, i) => (
        <G key={name} at={2} from={[30, 0]}>
          <Path soft d={`M400 ${70 + i * 110}C370 ${70 + i * 110} 380 180 354 180`} />
          <Box x={400} y={44 + i * 110} w={140} h={52} r={8} solid />
          <Label x={470} y={80 + i * 110} size={28}>
            {name}
          </Label>
        </G>
      ))}
    </Figure>
  );
}
