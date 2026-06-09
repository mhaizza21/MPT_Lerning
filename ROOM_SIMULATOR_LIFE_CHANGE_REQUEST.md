# Change Request: Make the AI Office Simulator Feel Alive

## Goal

Improve the current MPT AI Headquarters room simulator so it feels like a living futuristic AI office, not just avatars moving between abstract points.

The user wants to see AI agents living and working inside a futuristic office room:

- AI agents walking to their desks
- agents working at computers
- agents taking coffee breaks
- agents chatting with each other
- agents idling, resting, or sleeping when standby
- agents moving naturally between office zones
- the room feeling like a small Sims-style workplace simulation

## Current Issue

The current simulator has agents, movement, and command buttons, but the room still feels too empty and abstract. It needs more visible office life:

- desks should look like real futuristic workstations
- agents should have daily behavior loops
- agents should interact with furniture and each other
- rooms should contain clear zones, not only icon nodes
- speech bubbles should describe what the agents are doing in human-friendly ways

## Required Changes

### 1. Make the Room Look Like a Futuristic Office

Replace the mostly empty simulator grid with a richer office layout.

Add visible room zones:

- Work desks / AI work pods
- Coffee lounge
- Meeting table
- Server console / command wall
- Central AI core
- Relax/rest corner
- Pathways between zones

Each zone should be visually distinct and clickable.

The simulator should look like a top-down or isometric futuristic office, inspired by The Sims, but in a cyber command center style.

### 2. Add Agent Life States

Each agent should have a life state:

```ts
type AgentLifeState =
  | "working"
  | "walking"
  | "coffee"
  | "chatting"
  | "meeting"
  | "analyzing"
  | "resting"
  | "sleeping"
  | "idle";
```

State examples:

- `working`: agent is at desk, computer glow active
- `coffee`: agent walks to coffee lounge and shows coffee bubble
- `chatting`: two agents stand near each other with conversation bubbles
- `meeting`: agents gather at meeting table
- `analyzing`: agent works at server console with scanning glow
- `resting`: agent sits in lounge
- `sleeping`: standby agent sleeps or shows Zzz bubble

### 3. Add Autonomous Daily Behavior Loop

Agents should not only move when the user clicks buttons.

Implement an autonomous loop where every few seconds an available agent chooses a believable next action:

- go to assigned desk and work
- go to coffee lounge
- talk with another nearby agent
- inspect server console
- join meeting
- rest if standby

The behavior should feel semi-random but logical. For example:

- active agents work more often
- standby agents rest or sleep more often
- marketing agents chat/brainstorm more often
- finance agents analyze console more often
- ops agents inspect systems more often

### 4. Make Agent Actions Visible

When an agent reaches a zone, show clear visual feedback:

- Desk lights up when agent is working
- Coffee machine glows when agent is on coffee break
- Server console scans when agent analyzes systems
- Meeting table pulses when agents are meeting
- Speech bubbles appear above agents
- Sleeping/standby agents show `Zzz`

Speech bubble examples:

```text
Drafting campaign angles...
Checking margin signal...
Syncing with Ops Pilot...
Need coffee before next scan.
Reviewing CEO dashboard...
Analyzing server telemetry...
Brainstorming launch hooks...
Taking a standby nap...
```

### 5. Add Agent-to-Agent Conversation

Add a simple interaction where two agents can meet and chat.

Behavior:

- Pick two agents
- Move them to the meeting area or lounge
- Place them close to each other
- Show alternating speech bubbles
- Add a feed log like:

```text
Nova Strategy and Pixel Marketing are discussing launch angles.
```

Conversation topics should match agent roles:

- Strategy + Marketing: campaign angle
- Sales + Marketing: lead script
- Finance + CEO/Ops: budget signal
- Ops + Developer: system health

### 6. Improve User Controls

Keep the existing command buttons, but add more life-simulation commands:

- Send to Desk
- Coffee Break
- Start Meeting
- Pair Chat
- Analyze Console
- Rest / Standby

Clicking a command should visibly move one or more agents and update their life state.

Clicking a room zone should also send selected or available agents there.

### 7. Add Selected Agent Detail

When the user clicks an agent, show:

- name
- role
- current life state
- current thought
- destination
- energy level
- focus level

This makes the agents feel more like living characters, not just icons.

### 8. Keep MVP Scope Controlled

Do this first for:

- CEO Command Room
- Marketing Room

Do not expand to too many rooms until these two rooms feel alive.

## Visual Style

Use the current cyber dashboard style, but make the simulator more playful and readable.

Important:

- avoid an empty black grid
- make furniture visible
- make agents larger and easier to see
- keep neon accents but do not overdo glow
- room should feel like a futuristic workplace
- speech bubbles must be readable
- no overlapping text

## Acceptance Criteria

The update is complete when:

- the room visibly looks like an office, not an empty grid
- agents autonomously move even without user clicks
- agents perform at least 5 life actions: working, coffee, chatting, analyzing, resting/sleeping
- at least one command makes two agents meet and chat
- clicking an agent shows useful detail
- clicking room zones affects agent movement
- visual feedback appears at desks, coffee lounge, server console, and meeting area
- CEO and Marketing rooms both use the improved simulator
- mobile layout remains usable
- `npm run build` passes

