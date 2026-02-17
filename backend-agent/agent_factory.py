from langchain.agents import AgentExecutor, create_react_agent
from langchain_core.prompts import PromptTemplate

def create_agent(llm, tools, system_prompt):
    """
    Creates a LangChain AgentExecutor using create_react_agent.
    This uses the ReAct framework (Thought/Action/Observation) which is more robust
    for models like Mistral that struggle with strict tool call ID propagation.
    """
    # 1. Create the ReAct prompt template
    # We define a standard ReAct prompt that includes the system prompt
    template = '''{system_prompt}

You have access to the following tools:

{tools}

Use the following format:

Question: the input question you must answer
Thought: you should always think about what to do
Action: the action to take, should be one of [{tool_names}]
Action Input: the input to the action
Observation: the result of the action
... (this Thought/Action/Action Input/Observation can repeat N times)
Thought: I now know the final answer
Final Answer: the final answer to the original input question

Begin!

Question: {input}
Thought:{agent_scratchpad}'''

    prompt = PromptTemplate.from_template(template).partial(
        system_prompt=system_prompt
    )

    # 2. Construct the agent
    # create_react_agent handles the parsing of Thought/Action/Observation
    agent = create_react_agent(llm, tools, prompt)

    # 3. Create the executor (the runtime)
    # handle_parsing_errors=True is CRITICAL for ReAct agents as they can be chatty
    executor = AgentExecutor(
        agent=agent, 
        tools=tools, 
        verbose=True,
        handle_parsing_errors=True,
        max_iterations=15
    )

    return executor
