const OPENAI_ENDPOINT = import.meta.env.VITE_OPENAI_ENDPOINT
const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY
const LLM_MODEL = 'gpt-4o-mini'

export interface FillInTheBlankOption {
  word: string
  description: string
}

export interface FillInTheBlankUnderscore {
  wordPosition: number
  options: FillInTheBlankOption[]
}

export interface FillInTheBlankResult {
  originalText: string
  suggestedText: string
  underscores: FillInTheBlankUnderscore[]
}

const chatCompletionsUrl = () => {
  if (!OPENAI_ENDPOINT) {
    throw new Error('OPENAI_ENDPOINT is not configured')
  }
  const base = OPENAI_ENDPOINT.replace(/\/+$/, '')
  if (base.endsWith('/chat/completions')) {
    return base
  }
  return `${base}/chat/completions`
}

const useLLM = () => {
  const generateFillInTheBlank = async (text: string): Promise<FillInTheBlankResult> => {
    if (!OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not configured')
    }
    console.log(OPENAI_API_KEY)

    const response = await fetch(chatCompletionsUrl(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: LLM_MODEL,
        temperature: 0.7,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: [
              'You fill in the blanks of English sentences.',
              'The user provides text that contains blanks marked with underscores (e.g. ________). Give me multiple options for each underscore.',
              'Respond with a JSON object matching exactly this shape:',
              JSON.stringify({
                originalText: 'the input text unchanged',
                suggestedText: 'the full sentence with the best word filling each blank',
                underscores: [
                  {
                    wordPosition: 0,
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
      throw new Error(`LLM request failed: ${response.status} ${await response.text()}`)
    }

    const data = await response.json()
    const content: string | undefined = data.choices?.[0]?.message?.content
    if (!content) {
      throw new Error('LLM returned no content')
    }

    return JSON.parse(content) as FillInTheBlankResult
  }

  return { generateFillInTheBlank }
}

export default useLLM
