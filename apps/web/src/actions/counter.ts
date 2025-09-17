export const INCREMENT = "COUNTER/INCREMENT";
export const DECREMENT = "COUNTER/DECREMENT";
export const SET = "COUNTER/SET";

export const increment = () => ({ type: INCREMENT }) as const;
export const decrement = () => ({ type: DECREMENT }) as const;
export const setCounter = (value: number) => ({ type: SET, value }) as const;

export type CounterAction = ReturnType<
  typeof increment | typeof decrement | typeof setCounter
>;
