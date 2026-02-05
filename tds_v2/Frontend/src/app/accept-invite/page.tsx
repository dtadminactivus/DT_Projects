import AcceptInviteClient from './AcceptInviteClient';

export default function AcceptInvitePage({ searchParams }: { searchParams: { token?: string } }) {
  return <AcceptInviteClient token={searchParams.token} />;
}
