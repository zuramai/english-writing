const CHAT_COMPLETIONS_URL = '/api/llm/chat/completions'
const LLM_MODEL = 'deepseek/deepseek-v4.1-flash-1017'

export interface FillInTheBlankOption {
  word: string
  description: string
}

export interface FillInTheBlankUnderscore {
  options: FillInTheBlankOption[]
}

export interface FillInTheBlankResult {
  originalText: string
  suggestedText: string
  underscores: FillInTheBlankUnderscore[]
}

export interface RefineOption {
  text: string
  explanation: string
}

export interface RefineResult {
  options: RefineOption[]
}

const failedRequestError = async (response: Response) => {
  if (response.status === 404) {
    return new Error(
      'LLM proxy not configured: set OPENAI_ENDPOINT and OPENAI_API_KEY in .env and restart the dev server',
    )
  }
  return new Error(`LLM request failed: ${response.status} ${await response.text()}`)
}

const useLLM = () => {
  const generateFillInTheBlank = async (text: string): Promise<FillInTheBlankResult> => {
    const response = await fetch(CHAT_COMPLETIONS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: LLM_MODEL,
        temperature: 0.7,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: [
              'Fill in the blanks in the sentences. Respond with the language of the input text.',
              'The user provides text that contains blanks marked with underscores (e.g. ________). Give me multiple options for each underscore.',
              'Return exactly one entry in "underscores" per blank, in the order the blanks appear in the text.',
              'Respond with a JSON object matching exactly this shape:',
              JSON.stringify({
                originalText: 'the input text unchanged',
                suggestedText: 'the full sentence with the best word filling each blank',
                underscores: [
                  {
                    options: [{ word: 'a suggested word', description: 'why it fits' }],
                  },
                ],
              }),
            ].join('\n'),
          },
          { role: 'user', content: text },
        ],
      }),
    })

    if (!response.ok) {
      throw await failedRequestError(response)
    }

    const data = await response.json()
    const content: string | undefined = data.choices?.[0]?.message?.content
    if (!content) {
      throw new Error('LLM returned no content')
    }

    return JSON.parse(content) as FillInTheBlankResult
  }

  const refine = async (
    text: string,
    styleName: string,
    styleDescription: string,
  ): Promise<RefineResult> => {
    const response = await fetch(CHAT_COMPLETIONS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: LLM_MODEL,
        temperature: 0.8,
        max_tokens: 4096,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: [
              'You are a professional writing coach and copy-editor.',
              'Your task is to "refine" a given text by rewriting it in a requested style, while preserving its original language, meaning, and intent.',
              'Follow these rules strictly:',
              '1. Detect the language of the input text and write ALL output in that exact same language. For example, Indonesian input must produce Indonesian output, and English input must produce English output. Never translate into another language.',
              '2. Preserve the core meaning, facts, and intent. Do not add new facts or drop key details.',
              '3. Rewrite the text so it convincingly matches the requested style.',
              '4. Provide between 3 and 5 distinct rewrite options. Make them genuinely different in wording, sentence structure, and rhythm, not minor variations of the same sentence.',
              '5. For each option, give a short explanation of the stylistic choices you made.',
              'Respond with ONLY a JSON object (no prose, no markdown) matching exactly this shape:',
              JSON.stringify({
                options: [{ text: 'the refined text', explanation: 'a short note on the changes' }],
              }),
            ].join('\n'),
          },
          {
            role: 'user',
            content: [
              `Requested style: ${styleName}`,
              `Style description: ${styleDescription}`,
              '',
              'Original text:',
              text,
            ].join('\n'),
          },
        ],
      }),
    })

    if (!response.ok) {
      throw await failedRequestError(response)
    }

    const data = await response.json()
    const content: string | undefined = data.choices?.[0]?.message?.content
    if (!content) {
      throw new Error('LLM returned no content')
    }

    return JSON.parse(content) as RefineResult
  }

  return { generateFillInTheBlank, refine }
}

export default useLLM
