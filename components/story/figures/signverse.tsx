import { Arrow, Box, Check, Cross, Envelope, Figure, G, Label, Lock, Page, Path, Person, Pointer, Scribble } from "../parts";

/** Vertical bars standing for a document's fingerprint. */
function bars(x: number, y: number, seed: number) {
  let d = "";
  let v = seed;
  for (let i = 0; i < 16; i++) {
    v = (v * 9301 + 49297) % 233280;
    const h = 24 + (v / 233280) * 56;
    const bx = x + i * 7;
    d += `M${bx} ${y + 80 - h}V${y + 80}`;
  }
  return d;
}

export function Fields() {
  return (
    <Figure
      steps={3}
      label="A document with fields being placed on it: a signature box for one signer, another for a second signer, and a date."
    >
      <Page x={40} y={24} w={270} h={310} lines={6} />
      <G at={1} from={[300, -160]}>
        <Box x={62} y={248} w={130} h={56} solid />
        <Label x={127} y={286} size={28}>
          Sign
        </Label>
      </G>
      <G at={2} from={[230, -70]}>
        <Box x={206} y={248} w={86} h={56} solid dashed />
        <Label x={249} y={286} size={28}>
          Sign
        </Label>
      </G>
      <G at={3} from={[300, 0]}>
        <Box x={62} y={176} w={100} h={50} solid />
        <Label x={112} y={211} size={28}>
          Date
        </Label>
      </G>
      <Person x={400} y={74} />
      <Box x={372} y={136} w={56} h={28} r={6} />
      <Label x={400} y={204} size={28}>
        Signer A
      </Label>
      <Person x={500} y={74} />
      <Box x={472} y={136} w={56} h={28} r={6} dashed />
      <Label x={500} y={204} size={28}>
        Signer B
      </Label>
    </Figure>
  );
}

export function Links() {
  const people = [50, 150, 250];
  return (
    <Figure steps={3} label="One document sends a separate email with a signing link to each of three signers.">
      <Page x={30} y={70} w={150} h={200} lines={6} />
      {people.map((y, i) => (
        <Path key={y} soft dashed at={1} d={`M184 170C280 170 300 ${y + 24} 380 ${y + 24}`} />
      ))}
      {people.map((y, i) => (
        <Envelope key={y} x={386} y={y + 2} at={2} from={[-200, 170 - y - 24]} />
      ))}
      {people.map((y) => (
        <Person key={y} x={500} y={y} size={0.9} />
      ))}
      <Label x={105} y={316} size={30} at={3}>
        One link each
      </Label>
    </Figure>
  );
}

export function Otp() {
  const digits = ["4", "8", "1", "0", "7", "3"];
  return (
    <Figure steps={4} pace={1000} label="A code arrives by email, the signer types its six digits, and their email is confirmed.">
      <Envelope x={30} y={120} w={120} h={84} />
      <Label x={90} y={250} size={28}>
        Code by email
      </Label>
      <Arrow x1={166} y1={162} x2={212} y2={162} at={1} />
      {digits.map((digit, i) => (
        <G key={i}>
          <Box x={226 + i * 52} y={130} w={42} h={62} r={8} />
          <Label x={247 + i * 52} y={174} size={34} at={i < 3 ? 2 : 3} from={[0, 14]}>
            {digit}
          </Label>
        </G>
      ))}
      <G at={4} grow>
        <Check x={360} y={262} size={1.6} />
      </G>
      <Label x={400} y={272} size={30} anchor="start" at={4}>
        Confirmed
      </Label>
      <Lock x={300} y={268} at={0} off={4} />
      <Lock x={300} y={268} open at={4} />
    </Figure>
  );
}

export function OwnFields() {
  return (
    <Figure
      steps={3}
      label="A signer signs their own field. When their pointer reaches another signer's field, that field is locked."
    >
      <Page x={30} y={24} w={260} h={310} lines={6} />
      <Box x={56} y={192} w={150} h={56} />
      <Box x={56} y={262} w={150} h={56} dashed />
      <Scribble x={74} y={226} w={110} draw at={1} />
      <Pointer x={150} y={212} at={1} off={2} />
      <Pointer x={150} y={282} at={2} from={[0, -70]} />
      <G at={3} grow>
        <Box x={98} y={268} w={66} h={44} solid />
        <Lock x={131} y={292} size={0.9} />
      </G>
      <Label x={318} y={230} size={30} anchor="start">
        Your field
      </Label>
      <Label x={318} y={300} size={30} anchor="start">
        Someone else&rsquo;s
      </Label>
      <Label x={318} y={336} size={28} anchor="start" note at={3}>
        Locked to you
      </Label>
    </Figure>
  );
}

export function Tamper() {
  return (
    <Figure
      steps={5}
      pace={1200}
      label="A signed document produces a fingerprint that matches its seal. One comma changes, the fingerprint changes, and the seal no longer matches."
    >
      <Page x={30} y={40} w={150} h={210} lines={7} />
      <G at={3} grow>
        <circle cx={142} cy={114} r={13} />
        <Label x={142} y={126} size={34}>
          ,
        </Label>
      </G>
      <Label x={105} y={294} size={28} at={3}>
        One comma
      </Label>
      <Arrow x1={196} y1={145} x2={236} y2={145} at={1} />
      <Path d={bars(250, 105, 7)} at={1} off={4} />
      <Path d={bars(250, 105, 31)} at={4} />
      <Label x={302} y={230} size={28} at={1}>
        Fingerprint
      </Label>
      <G at={2} grow>
        <circle cx={460} cy={145} r={62} />
        <circle cx={460} cy={145} r={50} strokeDasharray="4 6" />
      </G>
      <Check x={460} y={145} size={1.5} at={2} off={5} />
      <Cross x={460} y={145} size={1.3} at={5} />
      <Label x={460} y={250} size={30} at={2} off={5}>
        Matches
      </Label>
      <Label x={460} y={250} size={30} at={5}>
        No match
      </Label>
    </Figure>
  );
}

export function Verify() {
  return (
    <Figure
      steps={4}
      label="An email holds a verify button. It opens a public page that checks a document and says whether it is genuine or changed."
    >
      <Box x={20} y={70} w={200} h={170} r={12} />
      <Path soft d="M42 104H196M42 126H170M42 148H184" />
      <Box x={42} y={176} w={124} h={44} r={22} />
      <Label x={104} y={207} size={28}>
        Verify
      </Label>
      <Label x={120} y={290} size={28}>
        In every email
      </Label>
      <Arrow x1={232} y1={198} x2={286} y2={198} at={1} />
      <Box x={296} y={40} w={244} h={250} r={10} />
      <Path d="M296 64H540" />
      <Label x={418} y={326} size={28}>
        Public check page
      </Label>
      <Page x={326} y={90} w={90} h={120} lines={4} at={2} off={4} />
      <G at={4}>
        <Page x={326} y={90} w={90} h={120} lines={4} />
        <Path d="M344 150H380" />
        <circle cx={392} cy={154} r={9} />
      </G>
      <Check x={474} y={140} size={1.4} at={3} off={4} />
      <Label x={474} y={200} size={28} at={3} off={4}>
        Genuine
      </Label>
      <Cross x={474} y={140} size={1.2} at={4} />
      <Label x={474} y={200} size={28} at={4}>
        Changed
      </Label>
    </Figure>
  );
}

export function Connected() {
  return (
    <Figure
      steps={2}
      label="Signverse in the middle, linked to the Propverse CRM by a partner API, with subscriptions paid through Payfast."
    >
      <Box x={20} y={140} w={150} h={84} />
      <Label x={95} y={192} size={30}>
        Propverse
      </Label>
      <Box x={230} y={126} w={160} h={112} solid />
      <Label x={310} y={192} size={34}>
        Signverse
      </Label>
      <Arrow x1={174} y1={170} x2={224} y2={170} at={1} />
      <Arrow x1={224} y1={196} x2={174} y2={196} at={1} />
      <Label x={200} y={116} size={28} at={1}>
        Partner API
      </Label>
      <G at={2} from={[60, 0]}>
        <Box x={430} y={146} w={110} h={72} r={10} />
        <Path d="M430 168H540" />
        <Path soft d="M446 200H486" />
      </G>
      <Arrow x1={424} y1={182} x2={396} y2={182} at={2} />
      <Label x={485} y={262} size={28} at={2}>
        Payfast
      </Label>
      <Label x={470} y={296} size={28} note at={2}>
        Subscriptions
      </Label>
    </Figure>
  );
}
