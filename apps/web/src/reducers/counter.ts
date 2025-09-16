import { INCREMENT, DECREMENT, SET } from '../actions/counter';
import { CounterAction } from '../actions/counter';

type State = { value: number };
const initialState: State = {
  value: 0,
};

export default function counter(state: State = initialState, action: CounterAction) {
    switch (action.type) {
        case INCREMENT: {
            return { ...state, value: state.value + 1 };
        }
        case DECREMENT: {
            return { ...state, value: state.value - 1 };
        }
        case SET: {
            return { ...state, value: action.value };
        }
        default: {
            return state;
        }
    }
}
