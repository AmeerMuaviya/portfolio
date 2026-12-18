import { Arrow, Box, Bubble, Building, Check, Clock, Dot, Figure, G, Label, Page, Path, Person, Phone, Spinner } from "../parts";

export function Grow() {
  const before = ["Listings", "Leads", "Deals"];
  const after = ["Matters", "Milestones", "Documents", "Finance"];
  return (
    <Figure
      steps={4}
      pace={1100}
      label="Propverse has a small deals module. It grows into Dealverse, a whole platform with modules for matters, milestones, documents and finance."
    >
      <Box x={20} y={40} w={200} h={270} />
      <Label x={120} y={88} size={32}>
        Propverse
      </Label>
      {before.map((name, i) => (
        <G key={name}>
          <Box x={40} y={112 + i * 62} w={160} h={48} r={8} dashed={i < 2} soft={i < 2} />
          <Label x={120} y={146 + i * 62} size={28}>
            {name}
          </Label>
        </G>
      ))}
      <Arrow x1={208} y1={260} x2={290} y2={240} at={1} />
      <G at={2} grow>
        <Box x={300} y={20} w={240} h={320} solid />
        <Label x={420} y={68} size={34}>
          Dealverse
        </Label>
      </G>
      {after.map((name, i) => (
        <G key={name} at={i < 2 ? 3 : 4} from={[0, 16]}>
          <Box x={322} y={92 + i * 60} w={196} h={46} r={8} />
          <Label x={420} y={125 + i * 60} size={28}>
            {name}
          </Label>
        </G>
      ))}
    </Figure>
  );
}

export function Milestones() {
  const xs = [60, 165, 270, 375, 480];
  const dates = ["3 Mar", "10 Mar", "17 Mar", "24 Mar", "31 Mar"];
  const later = ["24 Mar", "31 Mar", "7 Apr"];
  return (
    <Figure
      steps={4}
      label="A row of milestones from instruction to registration. The third one runs late, and every date after it moves later."
    >
      <Path d="M40 180H500" />
      <Label x={40} y={100} size={30} anchor="start">
        Instruction
      </Label>
      <Label x={520} y={100} size={30} anchor="end">
        Registration
      </Label>
      {xs.map((x, i) => (
        <circle key={x} cx={x} cy={180} r={14} style={{ fill: "var(--ground)" }} />
      ))}
      <Dot x={60} y={180} r={8} at={1} />
      <Dot x={165} y={180} r={8} at={1} />
      <G at={2} grow>
        <Clock x={270} y={124} r={24} hand={4} />
      </G>
      <Label x={270} y={88} size={28} at={2}>
        Late
      </Label>
      {dates.map((date, i) => (
        <Label key={date} x={xs[i]} y={232} size={28} off={i >= 2 ? 3 : undefined}>
          {date}
        </Label>
      ))}
      {later.map((date, i) => (
        <Label key={date} x={xs[i + 2]} y={232} size={28} at={3} from={[-40, 0]}>
          {date}
        </Label>
      ))}
      <Arrow x1={250} y1={276} x2={500} y2={276} at={4} />
      <Label x={375} y={320} size={28} note at={4}>
        Every date after it moves
      </Label>
    </Figure>
  );
}

export function Loop() {
  return (
    <Figure
      steps={3}
      label="Dealverse sends WhatsApp messages to clients, puts signings and lodgements in their calendar, and receives deals from agencies through an API."
    >
      <Box x={205} y={150} w={150} h={72} solid />
      <Label x={280} y={196} size={32}>
        Dealverse
      </Label>
      <Phone x={40} y={130} w={84} h={150} />
      <Bubble x={52} y={162} w={60} h={34} at={1} grow />
      <Label x={82} y={318} size={28}>
        WhatsApp
      </Label>
      <Arrow x1={198} y1={186} x2={134} y2={186} at={1} />
      <Box x={420} y={130} w={120} h={130} r={10} />
      <Path d="M420 160H540M460 160V260M500 160V260M420 194H540M420 228H540" soft />
      <Box x={462} y={196} w={36} h={30} r={4} at={2} grow />
      <Label x={480} y={300} size={28}>
        Calendar
      </Label>
      <Arrow x1={362} y1={186} x2={414} y2={186} at={2} />
      <G at={3} from={[0, -30]}>
        <Box x={220} y={20} w={120} h={56} />
        <Label x={280} y={58} size={28}>
          Agency
        </Label>
      </G>
      <Arrow x1={280} y1={84} x2={280} y2={142} at={3} />
      <Label x={290} y={118} size={28} note anchor="start" at={3}>
        API
      </Label>
    </Figure>
  );
}

export function Deeds() {
  return (
    <Figure
      steps={4}
      label="A deal goes from Dealverse through the LexisNexis gateway to the Deeds Office. The office approves it, and the status comes back to Dealverse."
    >
      <Box x={10} y={140} w={140} h={72} solid />
      <Label x={80} y={186} size={30}>
        Dealverse
      </Label>
      <Box x={196} y={140} w={160} h={72} />
      <Label x={276} y={186} size={30}>
        LexisNexis
      </Label>
      <Building x={404} y={90} w={130} />
      <Label x={469} y={226} size={28}>
        Deeds Office
      </Label>
      <Arrow x1={154} y1={176} x2={190} y2={176} at={1} />
      <Arrow x1={360} y1={176} x2={396} y2={176} at={2} />
      <G at={3} grow>
        <circle cx={469} cy={46} r={26} style={{ fill: "var(--ground)" }} />
        <Check x={469} y={46} />
      </G>
      <Path d="M469 244Q469 290 410 290H140Q80 290 80 222" at={4} draw />
      <Path d="M70 234L80 220L90 234" at={4} />
      <Label x={275} y={330} size={28} at={4}>
        Status comes back
      </Label>
    </Figure>
  );
}

export function Close() {
  return (
    <Figure steps={3} label="The finance team records the payment, and the deal folder closes.">
      <Person x={80} y={110} size={1.3} />
      <Label x={80} y={230} size={30}>
        Finance
      </Label>
      <Arrow x1={130} y1={150} x2={180} y2={150} at={1} />
      <Page x={194} y={60} w={140} h={180} lines={5} at={1} from={[-40, 0]} />
      <G at={2} grow>
        <Box x={216} y={186} w={96} h={42} r={21} solid />
        <Label x={264} y={216} size={28}>
          Paid
        </Label>
      </G>
      <Arrow x1={346} y1={150} x2={390} y2={150} at={3} />
      <G at={3}>
        <Path d="M404 110H450L464 126H540V240H404Z" />
        <Check x={472} y={180} size={1.4} />
      </G>
      <Label x={472} y={290} size={30} at={3}>
        Deal closed
      </Label>
    </Figure>
  );
}

export function Report() {
  return (
    <Figure
      steps={3}
      label="A request typed in plain words becomes a report that goes out on a schedule."
    >
      <Bubble x={20} y={20} w={520} h={68} lines={0} tail="right" />
      <Label x={40} y={64} size={30} anchor="start" at={1} from={[-20, 0]}>
        Every Monday, this week&rsquo;s registrations
      </Label>
      <Arrow x1={280} y1={112} x2={280} y2={146} at={2} />
      <G at={2} from={[0, -20]}>
        <Page x={190} y={156} w={180} h={190} lines={0} />
        <Path d="M208 196H352M208 228H352M208 260H352M208 292H352M268 182V310" soft />
      </G>
      <G at={3} grow>
        <circle cx={460} cy={240} r={36} style={{ fill: "var(--ground)" }} />
        <Spinner x={460} y={240} r={36}>
          <path d="M460 240L460 214" />
        </Spinner>
        <path d="M460 240L476 250" />
      </G>
      <Label x={460} y={316} size={28} at={3}>
        On schedule
      </Label>
    </Figure>
  );
}
