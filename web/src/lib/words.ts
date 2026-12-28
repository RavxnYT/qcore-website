const COUNT_WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten']
/** A number at the start of a sentence, as a word. */
export const countWord = (count: number) => COUNT_WORDS[count] ?? String(count)
