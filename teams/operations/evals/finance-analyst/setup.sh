# Puts the exam files into the empty folder that the session starts in.
cp -R "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/files/." .
