import { StateGraph, END, START } from "@langchain/langgraph";
import { getModel } from "./ai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { z } from "zod";

// Define the state of our compliance workflow
interface ComplianceState {
  regulationText: string;
  maps: any[];
  riskReport: any;
  auditSummary: string;
  errors: string[];
}

// 1. COMPLIANCE AGENT NODE
const complianceAgent = async (state: ComplianceState) => {
  const model = getModel("gemini-1.5-flash");
  const prompt = `You are a Principal Banking Compliance Agent. 
  Extract Measurable Action Points (MAPs) from this regulation.
  Text: ${state.regulationText}
  
  For each obligation, provide:
  - title (string)
  - description (string)
  - department (string: IT, Compliance, Finance, HR, Legal, Operations)
  - priority (string: High, Medium, Low)
  - deadline (string: e.g. 30 days)
  - evidenceRequired (string)

  Return ONLY a valid JSON array of these objects.`;

  const response = await model.invoke([
    new SystemMessage("You extract specific, actionable regulatory obligations as high-integrity JSON."),
    new HumanMessage(prompt)
  ]);

  // For this MVP, we parse the response. In a mature version, we'd use structured output tools.
  // We'll simulate structured output for now or use JSON parsing.
  try {
    // Attempt to extract JSON from text if not purely JSON
    const content = response.content.toString();
    const jsonMatch = content.match(/\[.*\]/s);
    const maps = jsonMatch ? JSON.parse(jsonMatch[0]) : [];
    return { maps };
  } catch (e) {
    return { errors: ["Failed to parse MAPs"] };
  }
};

// 2. RISK AGENT NODE
const riskAgent = async (state: ComplianceState) => {
  const model = getModel("gemini-1.5-flash");
  const prompt = `Analyze these compliance obligations for risk level and severity:
  ${JSON.stringify(state.maps)}
  
  Provide a JSON object with:
  - overallScore (0-100)
  - topRisks (array of strings)
  - mitigationStrategy (string)
  - reasoning (string: explain why the score was given)
  - impactAnalysis (string: business impact of non-compliance)`;

  const response = await model.invoke([
    new SystemMessage("You are a Senior Risk Architect. Analyze regulatory risk and provide business-aligned mitigation strategies in JSON."),
    new HumanMessage(prompt)
  ]);

  try {
    const content = response.content.toString();
    const jsonMatch = content.match(/\{.*\}/s);
    const riskReport = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
    return { riskReport };
  } catch (e) {
    return { errors: ["Failed to analyze risk"] };
  }
};

// 3. AUDIT AGENT NODE (Summarization)
const auditAgent = async (state: ComplianceState) => {
  const model = getModel("gemini-1.5-flash");
  const prompt = `Generate a Chief Audit Executive summary for these findings:
  MAPs: ${JSON.stringify(state.maps)}
  Risk: ${JSON.stringify(state.riskReport)}
  
  Focus on governance, timeline adherence, and operational resilience.`;

  const response = await model.invoke([
    new SystemMessage("You are a Chief Audit Executive. Provide professional, high-level audit summaries for the board."),
    new HumanMessage(prompt)
  ]);

  return { auditSummary: response.content.toString() };
};

// Define the Graph
const workflow = new StateGraph<ComplianceState>({
  channels: {
    regulationText: null,
    maps: null,
    riskReport: null,
    auditSummary: null,
    errors: null,
  }
})
  .addNode("compliance", complianceAgent)
  .addNode("risk", riskAgent)
  .addNode("audit", auditAgent)
  .addEdge(START, "compliance")
  .addEdge("compliance", "risk")
  .addEdge("risk", "audit")
  .addEdge("audit", END);

export const runComplianceWorkflow = async (text: string) => {
  const app = workflow.compile();
  const initialState: any = {
    regulationText: text,
    maps: [],
    riskReport: null,
    auditSummary: "",
    errors: []
  };

  const results: any = await app.invoke(initialState);
  return results;
};
