import React from "react";
import PropTypes from "prop-types";

export const Button = ({
  type = "button",
  className = "",
  disabled = false,
  onClick,
  children,
  ...props
}) => {
  return (
    <button
      type={type}
      className={`px-4 py-2 rounded font-semibold transition ${className}`}
      disabled={disabled}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  );
};

Button.propTypes = {
  type: PropTypes.oneOf(["button", "submit", "reset"]),
  className: PropTypes.string,
  disabled: PropTypes.bool,
  onClick: PropTypes.func,
  children: PropTypes.node.isRequired,
};

export default Button;
