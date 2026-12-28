cd /tmp/claude-0/s/751393510594/scratchpad/paper
node grab.cjs 1 1080x1920 full 0 761 2 0 & node grab.cjs 1 1080x1920 full 0 761 2 1 & node grab.cjs 2 1080x1920 full 761 1025 1 0 & wait; ls full | wc -l
