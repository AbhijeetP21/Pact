import { CallNotice, NoticeLink } from '@/components/call/CallNotice'

export default function RoomNotFound() {
  return (
    <CallNotice
      title="This room isn't available"
      body="The link may be mistyped, or the room has closed. Rooms close 12 hours after they're created."
      actions={
        <>
          <NoticeLink href="/room/new">Start a new call</NoticeLink>
          <NoticeLink href="/" quiet>
            Go to the homepage
          </NoticeLink>
        </>
      }
    />
  )
}
