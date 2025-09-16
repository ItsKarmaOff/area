import { useTranslation } from "react-i18next";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../reducers";
import { increment, decrement } from "../actions/counter";

export function HelloComponent() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const value = useSelector((state: RootState) => state.counter.value);

  return (
    <div>
      <div>{t("hello")}</div>
      <div>Counter: {value}</div>
      <button onClick={() => dispatch(increment())}>+1</button>
      <button onClick={() => dispatch(decrement())}>-1</button>
    </div>
  );
}
