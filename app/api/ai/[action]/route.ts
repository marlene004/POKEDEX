
import { NextRequest, NextResponse } from "next/server";
import { Agents, Tools } from "@/lib/ai-agents";

// 🧠 ORCHESTRATOR ENGINE
// ==========================================

function evaluateComplexity(action: string, body: any): { level: "SIMPLE" | "COMPLEX"; target: string } {
  // Logic to determine if we need an Agent or just a Tool
  
  if (action === "analyze") {
    return { level: "COMPLEX", target: "Analyst" }; 
  }
  
  if (action === "quick-check") {
     return { level: "SIMPLE", target: "TypeCalc" };
  }

  if (action === "build-team") return { level: "COMPLEX", target: "TeamBuilder" };
  if (action === "simulate") return { level: "COMPLEX", target: "Tactician" };
  if (action === "optimize") return { level: "COMPLEX", target: "Optimizer" };

  return { level: "SIMPLE", target: "Unknown" };
}

export async function POST(req: NextRequest, { params }: { params: { action: string } }) {
  const { action } = params;
  const body = await req.json();

  const decision = evaluateComplexity(action, body);
  const startTime = Date.now();

  console.log(`[ORCHESTRATOR] Incoming: ${action} | Complexity: ${decision.level} | Routing to: ${decision.target}`);

  try {
    let result;
    
    // 🔀 ROUTING LOGIC
    if (decision.level === "SIMPLE") {
        return NextResponse.json({ 
            mode: "DIRECT_TOOL",
            data: "Simple Calculation Done" 
        });

    } else {
        // 🔄 MULTI-AGENT HANDOFF (Slow Path)
        // Instantiate specific agent
        if (decision.target === "TeamBuilder") {
            result = await Agents.TeamBuilder.execute(body);
        } else if (decision.target === "Analyst") {
            result = await Agents.Analyst.execute(body.pokemon);
        } else if (decision.target === "Tactician") {
            result = await Agents.Tactician.execute(body);
        } else if (decision.target === "Optimizer") {
            result = await Agents.Optimizer.execute(body);
        }
        
        // Add Metadata for the Frontend "Trace"
        return NextResponse.json({
            ...result,
            _orchestrator: {
                complexity: "COMPLEX",
                agent: decision.target,
                latency: `${Date.now() - startTime}ms`,
                logic: "Delegated to Multi-Agent Core"
            }
        });
    }

  } catch (e) {
    console.error("AI Orchestrator Error:", e);
    return NextResponse.json({ error: "Erreur interne de l'IA" }, { status: 500 });
  }
}
