## Working with DateTime

When working with dates and time, use the `DateTime` module instead of `Date` and `Date.now`.

Use it for testable current time, safe parsing, ISO formatting, time zones,
and calendar arithmetic.

`DateTime.make` treats strings without a time zone, such as `2024-1-15`, as UTC.
Use `DateTime.makeZoned` with a `timeZone` and `adjustForTimeZone: true` for local clock time in a known zone.
`DateTime.setParts` keeps the original offset when it is valid for the edited local time. For example,
changing `03:30 EST` to `01:30` on a fall-back day keeps the second occurrence (`01:30 EST`).

Use `Duration.fromIso` and `Duration.formatIso` for fixed-length ISO 8601
durations. Both return `Option`; parsing rejects years and months, and
formatting returns `None` for infinite durations. Use `Duration.toMicros`
when an external API expects microseconds.
