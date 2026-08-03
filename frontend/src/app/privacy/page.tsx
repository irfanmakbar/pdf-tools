import { HardDrive, LockKeyhole, Network, Trash2 } from "lucide-react"

const facts = [
  {
    icon: HardDrive,
    title: "Processed on your server",
    description: "Documents go only to the private PDF Tools server you opened in your browser."
  },
  {
    icon: Trash2,
    title: "No intentional retention",
    description: "Native tools use memory. Office conversions use temporary folders removed after processing."
  },
  {
    icon: Network,
    title: "No cloud fallback",
    description: "The native app has no analytics SDK, cloud storage, or external PDF processing service."
  },
  {
    icon: LockKeyhole,
    title: "Private access",
    description: "Production requires credentials. Use HTTPS whenever the connection crosses an untrusted network."
  }
]

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight">Where your documents go</h1>
        <p className="mt-3 text-muted-foreground">
          This application is designed for self-hosting. Privacy depends on who controls the server
          and network—not merely on the website name.
        </p>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {facts.map(fact => {
          const Icon = fact.icon
          return (
            <div key={fact.title} className="rounded-xl border bg-card p-5">
              <Icon className="h-6 w-6 text-primary" />
              <h2 className="mt-4 font-semibold">{fact.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{fact.description}</p>
            </div>
          )
        })}
      </div>

      <div className="mt-10 rounded-xl border bg-muted/40 p-5 text-sm text-muted-foreground">
        If this service runs on another computer, the file leaves your device and travels to that
        computer. Use localhost, a trusted home network, or a private VPN. The server operator can
        control infrastructure logs, backups, and network access outside this application.
      </div>
    </div>
  )
}
