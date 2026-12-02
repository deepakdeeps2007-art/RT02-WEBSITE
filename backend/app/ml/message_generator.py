from typing import Dict


def generate_customer_message(
    grievance_category: str,
    decision: str,
    product_name: str = "your item",
    customer_name: str = "Customer",
    request_code: str = "",
) -> Dict[str, str]:
    """
    Generate a respectful, empathetic, non-accusatory resolution message
    matched to the detected grievance category and operational decision.
    Operators can edit the message before sending; never auto-sent.
    """
    ref = f" (Ref: {request_code})" if request_code else ""

    if grievance_category == "genuine_quality" and decision != "ESCALATE":
        subject = f"Update on your return request{ref} — Quality Concern"
        body = (
            f"Hi {customer_name},\n\n"
            f"Thank you for reaching out about {product_name}. We are sorry to hear that the item arrived "
            f"with a quality or defect issue—this is not the experience we want for you.\n\n"
            f"Your return request has been approved. Our courier partner will pick up the item at no extra cost, "
            f"and your full refund or replacement will be processed promptly once pickup is completed.\n\n"
            f"Thank you for your patience and for shopping with us."
        )
        tone = "Empathetic & Apologetic (Quality Resolution)"
    elif grievance_category == "genuine_fit" and decision != "ESCALATE":
        subject = f"Easy return or size exchange for {product_name}{ref}"
        body = (
            f"Hi {customer_name},\n\n"
            f"Thanks for letting us know that the fit of {product_name} wasn't quite right. "
            f"Finding the right size online can be tricky, and we're happy to help.\n\n"
            f"Your return request is approved with free pickup. If you would like an instant size exchange "
            f"instead of a refund, please reply with your preferred size and we will prioritize dispatch.\n\n"
            f"Warm regards,\nCustomer Care Team"
        )
        tone = "Helpful & Solution-Oriented (Fit / Exchange)"
    elif grievance_category == "genuine_wrong_item" and decision != "ESCALATE":
        subject = f"Apologies for the wrong item delivered{ref}"
        body = (
            f"Hi {customer_name},\n\n"
            f"We sincerely apologize that you received an incorrect item instead of {product_name}. "
            f"We have logged this fulfilment error with our warehouse team.\n\n"
            f"Your return pickup is scheduled at zero cost, and we will expedite your correct replacement "
            f"or full refund immediately upon pickup verification.\n\n"
            f"Thank you for bringing this to our attention."
        )
        tone = "Apologetic & Urgent (Fulfilment Error)"
    else:
        subject = f"Quick verification needed for your return request{ref}"
        body = (
            f"Hi {customer_name},\n\n"
            f"Thank you for submitting your return request for {product_name}. "
            f"To help us process your request smoothly and accurately, our support team is doing a quick "
            f"standard verification.\n\n"
            f"Could you please share a brief additional note on the issue you experienced (for example, "
            f"whether it relates to sizing, product condition, or item mismatch)? Once confirmed, we will "
            f"complete the next steps right away.\n\n"
            f"Thank you for your understanding."
        )
        tone = "Polite & Non-Accusatory (Verification / Clarification)"

    return {
        "subject": subject,
        "message": body,
        "tone": tone,
        "disclaimer": "Draft generated for operator review. Edit as needed before sending; messages are never sent automatically.",
    }
