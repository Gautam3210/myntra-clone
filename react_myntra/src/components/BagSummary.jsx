import axios from "axios";
import { useSelector } from "react-redux";

const BagSummary = ({}) => {
  const bagItemIds = useSelector((state) => state.bag);
  const items = useSelector((state) => state.items);
  const finalItems = items.filter((item) => {
    const itemIndex = bagItemIds.indexOf(item.id);
    return itemIndex >= 0;
  });

  const CONVENIENCE_FEES = 99;
  let totalItem = bagItemIds.length;
  let totalMRP = 0;
  let totalDiscount = 0;

  finalItems.forEach((bagItem) => {
    totalMRP += bagItem.original_price;
    totalDiscount += bagItem.original_price - bagItem.current_price;
  });

  let finalPayment = totalMRP - totalDiscount + CONVENIENCE_FEES;

  const handlePlaceOrderButton = async (payment) => {
    const { data } = await axios.post("http://localhost:8080/create-payment", {
      payment,
    });

    const res = await axios.get("http://localhost:8080/create-payment");

    const options = {
      key: res.data.key_id, // Replace with your Razorpay key_id
      amount: "50000", // Amount is in currency subunits. Default currency is INR. Hence, 50000 refers to 50000 paise
      currency: "INR",
      name: "Acme Corp",
      description: "Test Transaction",
      order_id: data.id, // This is the order_id created in the backend
      callback_url: `http://localhost:8080/payment-success`, // Your success URL
      prefill: {
        name: "Gaurav Kumar",
        email: "gaurav.kumar@example.com",
        contact: "9999999999",
      },
      theme: {
        color: "rgb(255, 63, 108)",
      },
    };

    const rzp = new Razorpay(options);
    rzp.open();
    // console.log(res.data.id)
  };

  return (
    <>
      <div className="bag-summary">
        <div className="bag-details-container">
          <div className="price-header">PRICE DETAILS ({totalItem} Items) </div>
          <div className="price-item">
            <span className="price-item-tag">Total MRP</span>
            <span className="price-item-value">₹{totalMRP}</span>
          </div>
          <div className="price-item">
            <span className="price-item-tag">Discount on MRP</span>
            <span className="price-item-value priceDetail-base-discount">
              -₹{totalDiscount}
            </span>
          </div>
          <div className="price-item">
            <span className="price-item-tag">Convenience Fee</span>
            <span className="price-item-value">₹99</span>
          </div>
          <hr />
          <div className="price-footer">
            <span className="price-item-tag">Total Amount</span>
            <span className="price-item-value">₹{finalPayment}</span>
          </div>
        </div>
        <button className="btn-place-order">
          <div
            className="css-xjhrni"
            onClick={() => {
              handlePlaceOrderButton(finalPayment);
            }}
          >
            PLACE ORDER
          </div>
        </button>
      </div>
    </>
  );
};

export default BagSummary;
