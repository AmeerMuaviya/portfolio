import { Arrow, Box, Browser, Bubble, Check, Cross, Figure, G, Label, Page, Path, Pointer } from "../parts";

/** A picture placeholder: a frame with a mountain and a sun. */
function Picture({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={4} style={{ fill: "var(--ground)" }} />
      <path d={`M${x + 6} ${y + h - 6}L${x + w * 0.38} ${y + h * 0.4}L${x + w * 0.6} ${y + h * 0.68}L${x + w * 0.74} ${y + h * 0.52}L${x + w - 6} ${y + h - 6}`} />
      <circle cx={x + w * 0.76} cy={y + h * 0.26} r={Math.min(w, h) * 0.09} />
    </g>
  );
}

/** A QR code, drawn as three corner squares and a few dots. */
function Qr({ x, y, size }: { x: number; y: number; size: number }) {
  const c = size * 0.3;
  return (
    <g>
      <rect x={x} y={y} width={size} height={size} rx={3} style={{ fill: "var(--ground)" }} />
      {[
        [x + 5, y + 5],
        [x + size - c - 5, y + 5],
        [x + 5, y + size - c - 5],
      ].map(([cx, cy]) => (
        <rect key={`${cx}${cy}`} x={cx} y={cy} width={c} height={c} rx={2} />
      ))}
      <path d={`M${x + size * 0.62} ${y + size * 0.62}h6M${x + size * 0.78} ${y + size * 0.78}h6M${x + size * 0.62} ${y + size * 0.8}h4`} />
    </g>
  );
}

export function Json() {
  const lines = ['"x": 112', '"y": 48', '"width": 300', '"height": 90', '"text": "..."'];
  return (
    <Figure
      steps={3}
      label="A layout file lists exact positions and sizes. When a longer title arrives, it runs out of its box and off the page, and a tall photo gets squashed."
    >
      <Box x={20} y={30} w={230} h={300} />
      <Label x={40} y={72} size={30} anchor="start">
        {"{"}
      </Label>
      {lines.map((line, i) => (
        <Label key={line} x={60} y={112 + i * 40} size={28} anchor="start">
          {line}
        </Label>
      ))}
      <Page x={300} y={30} w={240} h={300} lines={0} />
      <Box x={322} y={70} w={180} h={50} r={4} dashed soft />
      <Label x={332} y={106} size={30} anchor="start" off={1}>
        Sea view
      </Label>
      <Label x={332} y={106} size={30} anchor="start" at={1}>
        Sea view apartment with a garden
      </Label>
      <G at={2}>
        <Picture x={322} y={150} w={180} h={70} />
      </G>
      <G off={2}>
        <Picture x={322} y={140} w={130} h={130} />
      </G>
      <G at={3} grow>
        <circle cx={500} cy={290} r={24} style={{ fill: "var(--ground)" }} />
        <Cross x={500} y={290} size={0.8} />
      </G>
    </Figure>
  );
}

export function Merge() {
  return (
    <Figure
      steps={3}
      label="An HTML template with an empty name slot and a piece of JSON data go into PageStencil, and a PDF comes out with the name filled in."
    >
      <Page x={20} y={20} w={170} h={150} lines={2} />
      <Label x={40} y={140} size={30} anchor="start">
        {"Hi {{name}}"}
      </Label>
      <Label x={105} y={14} size={28} note>
        HTML
      </Label>
      <Box x={20} y={210} w={170} h={110} />
      <Label x={40} y={274} size={30} anchor="start">
        {'"name": "Ada"'}
      </Label>
      <Label x={105} y={346} size={28} note>
        JSON
      </Label>
      <Arrow x1={198} y1={100} x2={250} y2={160} at={1} />
      <Arrow x1={198} y1={264} x2={250} y2={200} at={1} />
      <G at={2} grow>
        <circle cx={290} cy={180} r={34} />
        <Path d="M276 180H304M290 166V194" />
      </G>
      <Arrow x1={330} y1={180} x2={364} y2={180} at={3} />
      <G at={3} from={[-30, 0]}>
        <Page x={374} y={60} w={160} h={220} lines={3} />
        <Label x={394} y={160} size={34} anchor="start">
          Hi Ada
        </Label>
        <Label x={454} y={318} size={30}>
          PDF
        </Label>
      </G>
    </Figure>
  );
}

export function Editor() {
  return (
    <Figure
      steps={3}
      label="The visual editor: text, a picture and a QR code are dragged one by one from the toolbar onto the page."
    >
      <Browser x={10} y={20} w={540} h={320} lines={0} />
      <Path d="M90 40V340" soft />
      <Label x={50} y={92} size={34}>
        T
      </Label>
      <Picture x={30} y={120} w={40} h={34} />
      <Qr x={32} y={180} size={36} />
      <Page x={200} y={56} w={220} h={270} lines={0} />
      <G at={1} from={[-160, 20]}>
        <Label x={222} y={110} size={36} anchor="start">
          Open house
        </Label>
        <Path soft d="M222 128H380M222 146H340" />
      </G>
      <G at={2} from={[-170, -40]}>
        <Picture x={222} y={168} w={176} h={90} />
      </G>
      <G at={3} from={[-180, -90]}>
        <Qr x={350} y={270} size={44} />
      </G>
      <Pointer x={400} y={294} at={3} from={[-180, -90]} />
    </Figure>
  );
}

export function Pages() {
  const xs = [20, 200, 380];
  return (
    <Figure
      steps={3}
      label="One page design becomes three pages. Rows that don't fit move to the next page, the table header repeats on each, and every page is numbered."
    >
      {xs.map((x, i) => (
        <G key={x} at={i} from={i ? [-60, 0] : undefined}>
          <Page x={x} y={30} w={160} h={240} lines={0} />
          <rect x={x + 16} y={50} width={104} height={20} rx={3} style={{ fill: "var(--ink)", stroke: "none" }} />
          {Array.from({ length: i === 2 ? 3 : 7 }, (_, r) => (
            <path key={r} d={`M${x + 16} ${92 + r * 24}H${x + 144}`} style={{ stroke: "#6e6e6a" }} />
          ))}
        </G>
      ))}
      {xs.map((x, i) => (
        <Label key={`n${x}`} x={x + 80} y={316} size={28} at={3}>
          {`Page ${i + 1} of 3`}
        </Label>
      ))}
    </Figure>
  );
}

export function Preview() {
  return (
    <Figure
      steps={2}
      label="The editor's preview and the final PDF side by side, breaking onto the next page at exactly the same place."
    >
      <Browser x={10} y={40} w={240} h={280} lines={0} />
      <Page x={40} y={76} w={180} h={220} lines={5} />
      <Path dashed d="M30 236H230" />
      <Label x={130} y={344} size={28}>
        Preview
      </Label>
      <Label x={280} y={200} size={56} at={1}>
        =
      </Label>
      <G at={1} from={[40, 0]}>
        <Page x={330} y={76} w={180} h={220} lines={5} />
        <Path dashed d="M320 236H520" />
        <Label x={420} y={344} size={28}>
          PDF
        </Label>
      </G>
      <G at={2} grow>
        <circle cx={280} cy={84} r={24} style={{ fill: "var(--ground)" }} />
        <Check x={280} y={84} size={0.8} />
      </G>
    </Figure>
  );
}

export function Ship() {
  const outs = [30, 130, 230];
  return (
    <Figure
      steps={3}
      label="PageStencil installed from npm, its editor embedded in another app, and its Docker container producing the same PDF on every machine."
    >
      <G at={1} from={[-30, 0]}>
        <Box x={10} y={40} w={180} h={64} r={8} />
        <Label x={26} y={82} size={28} anchor="start">
          npm install
        </Label>
      </G>
      <G at={2} from={[-30, 0]}>
        <Browser x={10} y={160} w={180} h={140} lines={0} />
        <Page x={60} y={196} w={80} h={90} lines={2} />
        <Label x={100} y={336} size={28}>
          Embedded editor
        </Label>
      </G>
      <Box x={220} y={110} w={150} h={140} solid />
      <Path d="M220 140H370M220 220H370" soft />
      <Label x={295} y={192} size={30}>
        Docker
      </Label>
      <Arrow x1={196} y1={72} x2={226} y2={104} at={1} />
      <Arrow x1={196} y1={230} x2={214} y2={216} at={2} />
      {outs.map((y, i) => (
        <G key={y} at={3} from={[-50, 0]}>
          <Arrow x1={378} y1={180} x2={418} y2={y + 44} />
          <Page x={428} y={y} w={64} h={86} lines={2} />
          <Check x={516} y={y + 44} size={0.8} />
        </G>
      ))}
    </Figure>
  );
}

export function Mcp() {
  const tools = ["Create", "Validate", "Render"];
  return (
    <Figure
      steps={3}
      label="An AI agent asks for an invoice. Through the MCP server it creates a template, validates it and renders it to a PDF."
    >
      <Bubble x={20} y={20} w={260} h={64} lines={0} />
      <Label x={40} y={63} size={30} anchor="start">
        Make me an invoice
      </Label>
      <Label x={300} y={62} size={28} note anchor="start">
        AI agent
      </Label>
      {tools.map((name, i) => (
        <G key={name} at={i + 1}>
          <Box x={160} y={130 + i * 70} w={170} h={52} r={8} solid />
          <Label x={245} y={166 + i * 70} size={28}>
            {name}
          </Label>
          <Check x={136} y={156 + i * 70} size={0.8} />
        </G>
      ))}
      <Arrow x1={338} y1={296} x2={384} y2={260} at={3} />
      <G at={3} grow>
        <Page x={394} y={130} w={130} h={180} lines={5} />
      </G>
    </Figure>
  );
}
