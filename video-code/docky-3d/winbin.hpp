#include <fcntl.h>
#include <io.h>
#include <cstdio>
static const int winbin_ = _setmode(_fileno(stdout), _O_BINARY);
