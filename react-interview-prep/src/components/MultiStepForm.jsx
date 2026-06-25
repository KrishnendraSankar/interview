import { useSelector, useDispatch } from "react-redux";
import { nextStep, previousStep } from "../redux/formSlice";
import { useEffect } from "react";
import PersonalInfoForm from "./PersonalInfoForm";
import ShippingInfoForm from "./ShippingInfoForm";
import FormReview from "./FormReview";
import { loadFromLocalStorage } from "../redux/formSlice";

const MultiStepForm = () => {
  const dispatch = useDispatch();
  const currentStep = useSelector((state) => state.form.currentStep);
  const PersonalInfo = useSelector((state) => state.form.personalInfo);
  const ShippingInfo = useSelector((state) => state.form.shippingInfo);
  const formData = useSelector((state) => state.form);
  const handleNext = () => {
    dispatch(nextStep());
  };
  const handlePrevious = () => {
    dispatch(previousStep());
  };
  const handleSubmit = () => {
    dispatch(resetForm());
    alert(
      "Form submitted successfully!",
      JSON.stringify({ formData }, null, 2),
    );
  };
  useEffect(() => {
    const savedFormData = localStorage.getItem("formData");
    if (savedFormData) {
      dispatch(loadFromLocalStorage(JSON.parse(savedFormData)));
    }
  }, [dispatch]);

  useEffect(() => {
    localStorage.setItem("formData", JSON.stringify(formData));
  }, [formData]);

  return (
    <div>
      {currentStep === 0 && <PersonalInfoForm onNext={handleNext} />}
      {currentStep === 1 && (
        <ShippingInfoForm onPrevious={handlePrevious} onNext={handleNext} />
      )}
      {currentStep === 2 && (
        <FormReview onSubmit={handleSubmit} onPrevious={handlePrevious} />
      )}
    </div>
  );
};

export default MultiStepForm;
