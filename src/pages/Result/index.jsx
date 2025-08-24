import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { BsArrowReturnRight } from "react-icons/bs";
import "./index.scss";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../fisebase/config";
import { getCookie } from "../../helpers/cookie";
function Result() {
  const param = useParams();
  const [answerDetail, setAnswerDetail] = useState([]);
  const [question, setQuestion] = useState([]);
  const navigate = useNavigate();
  //lấy id của câu trả lời để làm trang chi tiết
  useEffect(() => {
    const fetchApi = async () => {
      const data = await getDoc(doc(db, "answers", param.id));
      setAnswerDetail([{ id: data.id, ...data.data() }] || []);
    };
    fetchApi();
  }, []);

  useEffect(() => {
    const fetchApi = async () => {
      if (answerDetail.length) {
        const data = await getDoc(doc(db, "questions", answerDetail[0]?.questionId));
        setQuestion([{ id: data.id, ...data.data() }] || []);
      }
    };
    fetchApi();
  }, [answerDetail]);

  // console.log(answerDetail)
  // console.log(question)
  const mapAnswer =
    answerDetail.length &&
    new Map(
      answerDetail[0].answers.map((item) => [
        parseInt(item.questionId),
        parseInt(item.answer),
      ])
    );
  const dataEnd = question[0]?.questions.map((item) => ({
    ...item,
    useChoiseAnswer: mapAnswer.get(item.id),
  }));
  const quantityAnswerCorect = dataEnd?.reduce((acc, curr) => {
    if (curr.correctAnswer === curr.useChoiseAnswer) {
      return acc + 1
    }
    return acc;
  }, 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    navigate(`/question/${answerDetail[0]?.questionId}`);
  };
  return (
    <>
      <div className="qs">
        <h2 className="qs__header">Quiz</h2>
        {dataEnd?.length > 0 &&
          <div className="inf">
            <div className="inf__view">
              <div className="inf__name">{question[0].name}</div>
              <div className="inf__result">
                <div className="inf__total"> Tổng: {dataEnd.length}</div>
                <div className="inf__correct">Đúng: {quantityAnswerCorect}</div>
                <div className="inf__wrong">Sai: {dataEnd.length - quantityAnswerCorect}</div>
              </div>
            </div>
          </div>
        }
        <form className="qs__form" onSubmit={handleSubmit}>
          {
            <div className="qs__item">
              {dataEnd &&
                dataEnd.map((x, index) => (
                  <div className="qs__answers">
                    <div className="qs__name">
                      {index + 1 + ". "}
                      {x.question}
                      {/* <span className={x.correctAnswer === x.useChoiseAnswer ? "qs__tag--correct" : "qs__tag--wrong"}></span> */}
                    </div>
                    <ol type="A">
                      {x.answers.map((items, itemsIndex) => (
                        <li>
                          <input
                            type="radio"
                            value={itemsIndex}
                            name={x.id}
                          // id={`answer-${index}-${itemsIndex}`}
                          />
                          <label
                            className={`qs__lable ${itemsIndex === x.correctAnswer
                              ? "qs__lable--corect"
                              : itemsIndex === x.useChoiseAnswer
                                ? "qs__lable--wrong"
                                : ""
                              }`}
                          // htmlFor={`answer-${index}-${itemsIndex}`}
                          >
                            {items}
                          </label>
                          {itemsIndex === x.correctAnswer && (
                            <div className="qs__explanation">
                              <BsArrowReturnRight /> {x.explanation}
                            </div>
                          )}
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
            </div>
          }
          <div className="qs__submit">
            <button type="submit">Làm Lại</button>
          </div>
        </form>
      </div>
    </>
  );
}
export default Result;
