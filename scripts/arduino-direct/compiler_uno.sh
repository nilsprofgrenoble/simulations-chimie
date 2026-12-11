#!/bin/bash
# Compilation « comme l'IDE Arduino » pour une carte Uno (ATmega328P, 16 MHz) : bash compiler_uno.sh public/programmes/*.ino
# Demande avr-gcc (apt install gcc-avr avr-libc binutils-avr) et le noyau ArduinoCore-avr.
set -e
CORE=${CORE:-/tmp/ArduinoCore-avr}      # git clone --depth 1 https://github.com/arduino/ArduinoCore-avr $CORE
OUT=${OUT:-/tmp/compil-uno}; mkdir -p $OUT/core
FL="-mmcu=atmega328p -DF_CPU=16000000L -DARDUINO=10819 -DARDUINO_AVR_UNO -DARDUINO_ARCH_AVR -I$CORE/cores/arduino -I$CORE/variants/standard -Os -ffunction-sections -fdata-sections -w"
if [ ! -f $OUT/core/core.a ]; then
  for f in $CORE/cores/arduino/*.c; do avr-gcc -c -std=gnu11 $FL $f -o $OUT/core/$(basename $f).o; done
  for f in $CORE/cores/arduino/*.cpp; do avr-g++ -c -std=gnu++11 -fno-exceptions $FL $f -o $OUT/core/$(basename $f).o; done
  avr-ar rcs $OUT/core/core.a $OUT/core/*.o
fi
for ino in "$@"; do
  n=$(basename $ino .ino)
  { echo '#include <Arduino.h>'; echo '#line 1'; cat $ino; } > $OUT/$n.cpp
  avr-g++ -c -std=gnu++11 -fno-exceptions -Wall -Wextra $FL -w $OUT/$n.cpp -o $OUT/$n.o
  avr-g++ -c -std=gnu++11 -fno-exceptions -Wall -Wextra ${FL/-w/} $OUT/$n.cpp -o /dev/null 2>&1 | grep -E "warning|error" || echo "  (aucun avertissement)"
  avr-gcc -mmcu=atmega328p -Wl,--gc-sections $OUT/$n.o $OUT/core/core.a -lm -o $OUT/$n.elf
  avr-size $OUT/$n.elf | tail -1 | awk -v n=$n '{printf "%s : programme %d octets (sur 32256), mémoire dynamique %d octets (sur 2048)\n", n, $1+$2, $2+$3}'
done
