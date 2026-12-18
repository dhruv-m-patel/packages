import { useState } from 'react';
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  H2,
  Input,
  Label,
  Muted,
  Progress,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@dhruv-m-patel/react-components';
import { useToggle } from '@dhruv-m-patel/react-hooks';

/** Consistent frame so every example reads the same way. */
function Demo({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <CardDescription className="text-xs">{hint}</CardDescription>
      </CardHeader>
      <CardContent className="flex min-h-24 flex-wrap items-center gap-3">
        {children}
      </CardContent>
    </Card>
  );
}

function FormsTab() {
  const [plan, setPlan] = useState('team');
  const [volume, setVolume] = useState([60]);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Demo title="Input + Label" hint="Accessible pairing via htmlFor">
        <div className="w-full space-y-2">
          <Label htmlFor="demo-email">Work email</Label>
          <Input id="demo-email" type="email" placeholder="you@example.com" />
        </div>
      </Demo>

      <Demo title="Select" hint="Radix listbox, keyboard navigable">
        <div className="w-full space-y-2">
          <Label htmlFor="demo-plan">Plan</Label>
          <Select value={plan} onValueChange={setPlan}>
            <SelectTrigger id="demo-plan">
              <SelectValue placeholder="Choose a plan" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="solo">Solo</SelectItem>
              <SelectItem value="team">Team</SelectItem>
              <SelectItem value="org">Organization</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Demo>

      <Demo title="Checkbox + Switch" hint="Controlled booleans">
        <div className="flex items-center gap-2">
          <Checkbox id="demo-terms" defaultChecked />
          <Label htmlFor="demo-terms" className="text-sm">
            Accept terms
          </Label>
        </div>
        <div className="flex items-center gap-2">
          <Switch id="demo-notify" defaultChecked />
          <Label htmlFor="demo-notify" className="text-sm">
            Notifications
          </Label>
        </div>
      </Demo>

      <Demo title="RadioGroup" hint="Single choice from a set">
        <RadioGroup defaultValue="monthly" className="flex gap-6">
          {['monthly', 'yearly'].map((value) => (
            <div key={value} className="flex items-center gap-2">
              <RadioGroupItem value={value} id={`demo-${value}`} />
              <Label htmlFor={`demo-${value}`} className="text-sm capitalize">
                {value}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </Demo>

      <Demo title="Slider" hint={`Current value: ${volume[0]}`}>
        <Slider
          value={volume}
          onValueChange={setVolume}
          max={100}
          step={1}
          aria-label="Volume"
        />
      </Demo>

      <Demo title="Textarea" hint="Multi-line input">
        <Textarea placeholder="Tell us what you are building…" rows={3} />
      </Demo>
    </div>
  );
}

function FeedbackTab() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Demo title="Alert" hint="default and destructive variants">
        <div className="w-full space-y-3">
          <Alert>
            <AlertTitle>Heads up</AlertTitle>
            <AlertDescription>
              This page was rendered on the server, then hydrated.
            </AlertDescription>
          </Alert>
          <Alert variant="destructive">
            <AlertTitle>Validation failed</AlertTitle>
            <AlertDescription>
              The API rejects responses that do not match api/api.yaml.
            </AlertDescription>
          </Alert>
        </div>
      </Demo>

      <Demo title="Progress" hint="Determinate indicator">
        <div className="w-full space-y-3">
          <Progress value={72} />
          <Muted className="text-xs">72% of the way there</Muted>
        </div>
      </Demo>

      <Demo title="Badge" hint="Four variants for status">
        <Badge>default</Badge>
        <Badge variant="secondary">secondary</Badge>
        <Badge variant="destructive">destructive</Badge>
        <Badge variant="outline">outline</Badge>
      </Demo>

      <Demo title="Avatar" hint="Image with text fallback">
        <Avatar>
          <AvatarFallback>DP</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>WA</AvatarFallback>
        </Avatar>
      </Demo>
    </div>
  );
}

function OverlaysTab() {
  const [open, toggleOpen] = useToggle(false);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Demo title="Dialog" hint="Open state from useToggle">
        <Dialog open={open} onOpenChange={toggleOpen}>
          <DialogTrigger asChild>
            <Button variant="outline">Open dialog</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Rendered on the client</DialogTitle>
              <DialogDescription>
                The trigger shipped in the server HTML; the overlay mounts after
                hydration.
              </DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      </Demo>

      <Demo title="Tooltip" hint="Hover or focus the button">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="secondary">Hover me</Button>
            </TooltipTrigger>
            <TooltipContent>Positioned by Radix</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </Demo>
    </div>
  );
}

export default function ComponentShowcase() {
  return (
    <section
      id="components"
      className="scroll-mt-20 border-y bg-muted/30 py-20"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <H2>Components</H2>
          <Muted className="mt-3 block">
            A representative slice of{' '}
            <span className="font-medium">@dhruv-m-patel/react-components</span>
            , grouped the way you would reach for them. The library exports more
            than is shown here.
          </Muted>
        </div>

        <Tabs defaultValue="forms" className="mt-10">
          <TabsList>
            <TabsTrigger value="forms">Forms</TabsTrigger>
            <TabsTrigger value="feedback">Feedback</TabsTrigger>
            <TabsTrigger value="overlays">Overlays</TabsTrigger>
          </TabsList>
          <TabsContent value="forms" className="mt-6">
            <FormsTab />
          </TabsContent>
          <TabsContent value="feedback" className="mt-6">
            <FeedbackTab />
          </TabsContent>
          <TabsContent value="overlays" className="mt-6">
            <OverlaysTab />
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}
