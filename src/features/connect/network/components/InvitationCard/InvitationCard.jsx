import PersonCard from "../PersonCard/PersonCard";

import { CONNECTION_RELATIONSHIP_STATUS } from "../../constants/network.constants";

const InvitationCard = ({ invitation, type, isRefreshing }) => {
  const isReceived = type === "received";

  const user = isReceived ? invitation.requester : invitation.recipient;

  if (!user) {
    return null;
  }

  const person = {
    ...user,
    connection: {
      _id: invitation._id,

      status: isReceived
        ? CONNECTION_RELATIONSHIP_STATUS.REQUEST_RECEIVED
        : CONNECTION_RELATIONSHIP_STATUS.REQUEST_SENT,

      updatedAt: invitation.updatedAt,
    },
  };

  return <PersonCard person={person} isRefreshing={isRefreshing} />;
};

export default InvitationCard;
